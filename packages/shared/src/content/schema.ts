import { z } from 'zod';
import { uuidSchema } from '../ids';
import { embedSchema } from './embeds';
import { hasUnsafeUrlCharacters } from './urls';

export const MAX_CONTENT_BYTES = 1024 * 1024;
/** JSON container depth, counting the document object as 1. */
export const MAX_CONTENT_DEPTH = 32;
export const MAX_CONTENT_NODES = 10_000;
export const MAX_TEXT_LENGTH = 100_000;
export const MAX_CAPTION_LENGTH = 2000;

export const linkHrefSchema = z
  .string()
  .min(1)
  .max(2048)
  .refine((href) => {
    if (hasUnsafeUrlCharacters(href)) return false;
    try {
      const url = new URL(href);
      return ['https:', 'http:', 'mailto:'].includes(url.protocol);
    } catch {
      return false;
    }
  }, 'El enlace debe usar https:, http: o mailto:');

export const contentMarkSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('bold') }).strict(),
  z.object({ type: z.literal('italic') }).strict(),
  z.object({ type: z.literal('underline') }).strict(),
  z
    .object({
      type: z.literal('link'),
      attrs: z.object({ href: linkHrefSchema }).strict(),
    })
    .strict(),
]);
export type ContentMark = z.infer<typeof contentMarkSchema>;
const marksSchema = z
  .array(contentMarkSchema)
  .max(4)
  .refine(
    (marks) => new Set(marks.map((mark) => mark.type)).size === marks.length,
    'No se permiten marcas repetidas',
  );
const inlineNodeSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('text'),
      text: z.string().min(1).max(MAX_TEXT_LENGTH),
      marks: marksSchema.optional(),
    })
    .strict(),
  z.object({ type: z.literal('hardBreak') }).strict(),
]);
export type InlineNode = z.infer<typeof inlineNodeSchema>;
const paragraphSchema = z
  .object({
    type: z.literal('paragraph'),
    content: z.array(inlineNodeSchema).optional(),
  })
  .strict();
const headingSchema = z
  .object({
    type: z.literal('heading'),
    attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]) }).strict(),
    content: z.array(inlineNodeSchema).optional(),
  })
  .strict();
const horizontalRuleSchema = z
  .object({ type: z.literal('horizontalRule') })
  .strict();
const imageSchema = z
  .object({
    type: z.literal('image'),
    attrs: z
      .object({
        mediaId: uuidSchema,
        caption: z.string().max(MAX_CAPTION_LENGTH).optional(),
      })
      .strict(),
  })
  .strict();
const embedNodeSchema = z
  .object({ type: z.literal('embed'), attrs: embedSchema })
  .strict();
export type ListItemNode = { type: 'listItem'; content: BlockNode[] };
export type BlockNode =
  | z.infer<typeof paragraphSchema>
  | z.infer<typeof headingSchema>
  | z.infer<typeof horizontalRuleSchema>
  | z.infer<typeof imageSchema>
  | z.infer<typeof embedNodeSchema>
  | { type: 'bulletList' | 'orderedList'; content: ListItemNode[] }
  | { type: 'blockquote'; content: BlockNode[] };
export interface ContentDocument {
  type: 'doc';
  content: BlockNode[];
}

const listItemSchema: z.ZodType<ListItemNode> = z.lazy(() =>
  z
    .object({
      type: z.literal('listItem'),
      content: z
        .array(blockNodeSchema)
        .min(1)
        .refine(
          (nodes) => nodes[0]?.type === 'paragraph',
          'La lista debe comenzar con un párrafo',
        ),
    })
    .strict(),
);
const blockNodeSchema: z.ZodType<BlockNode> = z.lazy(() =>
  z.discriminatedUnion('type', [
    paragraphSchema,
    headingSchema,
    horizontalRuleSchema,
    imageSchema,
    embedNodeSchema,
    z
      .object({
        type: z.literal('bulletList'),
        content: z.array(listItemSchema).min(1),
      })
      .strict(),
    z
      .object({
        type: z.literal('orderedList'),
        content: z.array(listItemSchema).min(1),
      })
      .strict(),
    z
      .object({
        type: z.literal('blockquote'),
        content: z.array(blockNodeSchema).min(1),
      })
      .strict(),
  ]),
);

/** Bound untrusted input before recursive Zod parsing (including cyclic JS objects). */
const boundedJsonSchema = z.unknown().superRefine((value, ctx) => {
  const stack = [{ value, depth: 1 }];
  const seen = new WeakSet<object>();
  let nodes = 0;
  let values = 0;
  let stringLength = 0;
  const reject = () =>
    ctx.addIssue({
      code: 'custom',
      message:
        'El contenido supera los límites de tamaño o profundidad o no es JSON',
    });
  while (stack.length) {
    const entry = stack.pop();
    if (!entry) break;
    const item = entry.value;
    if (++values > MAX_CONTENT_NODES * 10) return reject();
    if (typeof item === 'string') {
      stringLength += item.length;
      if (stringLength > MAX_CONTENT_BYTES) return reject();
    } else if (item !== null && typeof item === 'object') {
      if (entry.depth > MAX_CONTENT_DEPTH || seen.has(item)) return reject();
      seen.add(item);
      if ('type' in item && ++nodes > MAX_CONTENT_NODES) return reject();
      const children: unknown[] = Array.isArray(item)
        ? item
        : Object.values(item);
      if (children.length > MAX_CONTENT_NODES * 10) return reject();
      for (const child of children)
        stack.push({ value: child, depth: entry.depth + 1 });
    } else if (
      item !== null &&
      typeof item !== 'boolean' &&
      (typeof item !== 'number' || !Number.isFinite(item))
    ) {
      return reject();
    }
  }
  try {
    if (
      new TextEncoder().encode(JSON.stringify(value)).length > MAX_CONTENT_BYTES
    )
      reject();
  } catch {
    reject();
  }
});

export const contentDocumentSchema = boundedJsonSchema.pipe(
  z
    .object({
      type: z.literal('doc'),
      content: z.array(blockNodeSchema),
    })
    .strict(),
);

/** Unique image IDs in document order. Pass the result of contentDocumentSchema.parse. */
export function collectMediaIds(doc: ContentDocument): string[] {
  const ids = new Set<string>();
  const visit = (nodes: BlockNode[]) => {
    for (const node of nodes) {
      if (node.type === 'image') ids.add(node.attrs.mediaId);
      else if (node.type === 'blockquote') visit(node.content);
      else if (node.type === 'bulletList' || node.type === 'orderedList') {
        for (const item of node.content) visit(item.content);
      }
    }
  };
  visit(doc.content);
  return [...ids];
}
