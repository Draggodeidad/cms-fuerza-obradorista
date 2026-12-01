import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const root = fileURLToPath(
  new URL('../../apps/web/.svelte-kit/output/', import.meta.url),
);
const manifestPath = path.join(root, 'server/manifest-full.js');
const { manifest } = await import(pathToFileURL(manifestPath).href);
const clientManifest = JSON.parse(
  await readFile(path.join(root, 'client/.vite/manifest.json'), 'utf8'),
);
const forbidden = /(?:@tiptap|zod|better-auth|components\/admin)/i;
let failed = false;
for (const route of manifest.routes.filter(
  (item) =>
    item.page && !item.id.startsWith('/admin') && !item.id.startsWith('/dev'),
)) {
  const nodes = await Promise.all(
    [
      ...route.page.layouts.filter((index) => index != null),
      route.page.leaf,
    ].map((index) => manifest.nodes[index]()),
  );
  let csr = true;
  for (const node of nodes)
    if (node.universal?.csr !== undefined) csr = node.universal.csr;
  const files = new Set(
    csr
      ? [...manifest.client.imports, ...nodes.flatMap((node) => node.imports)]
      : [],
  );
  let bytes = 0;
  for (const file of files) {
    const content = await readFile(path.join(root, 'client', file));
    bytes += gzipSync(content).length;
    const entries = Object.entries(clientManifest).filter(
      ([, entry]) => entry.file === file,
    );
    if (
      entries.some(([key]) => forbidden.test(key)) ||
      forbidden.test(content.toString())
    ) {
      console.error(
        `${route.id}: dependencia administrativa o prohibida en ${file}`,
      );
      failed = true;
    }
  }
  const limit = route.id.includes('[slug]') ? 60 * 1024 : 0;
  console.log(`${route.id}: ${bytes} bytes gzip (máximo ${limit})`);
  if (bytes > limit) failed = true;
}
if (failed) process.exitCode = 1;
