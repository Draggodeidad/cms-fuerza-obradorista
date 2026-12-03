import {
  MAX_CAPTION_LENGTH,
  MAX_CONTENT_BYTES,
  MAX_CONTENT_DEPTH,
  MAX_CONTENT_NODES,
  MAX_TEXT_LENGTH,
} from '@fo/shared/content/schema';

/** Match the schema's JSON-container depth and measure all limits without copying them. */
export function nearContentLimit(value: unknown): boolean {
  if (
    new TextEncoder().encode(JSON.stringify(value)).length >=
    MAX_CONTENT_BYTES * 0.9
  )
    return true;
  const stack = [{ value, depth: 1 }];
  let nodes = 0;
  while (stack.length) {
    const entry = stack.pop()!;
    if (entry.value && typeof entry.value === 'object') {
      if (entry.depth >= MAX_CONTENT_DEPTH * 0.9) return true;
      if ('type' in entry.value && ++nodes >= MAX_CONTENT_NODES * 0.9)
        return true;
      for (const child of Object.values(entry.value))
        stack.push({ value: child, depth: entry.depth + 1 });
    } else if (
      typeof entry.value === 'string' &&
      entry.value.length >= MAX_TEXT_LENGTH * 0.9
    )
      return true;
  }
  function captionNear(item: unknown): boolean {
    if (!item || typeof item !== 'object') return false;
    if (
      'type' in item &&
      item.type === 'image' &&
      'attrs' in item &&
      item.attrs &&
      typeof item.attrs === 'object' &&
      'caption' in item.attrs &&
      typeof item.attrs.caption === 'string' &&
      item.attrs.caption.length >= MAX_CAPTION_LENGTH * 0.9
    )
      return true;
    return Object.values(item).some(captionNear);
  }
  return captionNear(value);
}
