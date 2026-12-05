import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(
  new URL('../../apps/web/package.json', import.meta.url),
);
const subset = require('subset-font');
const ranges = [
  [0x20, 0x7e],
  [0xa0, 0xff],
  [0x2013, 0x2014],
  [0x2018, 0x201d],
  [0x2022, 0x2022],
  [0x2026, 0x2026],
  [0x20ac, 0x20ac],
];
const text = ranges
  .flatMap(([start, end]) =>
    Array.from({ length: end - start + 1 }, (_, i) =>
      String.fromCodePoint(start + i),
    ),
  )
  .join('');
const root = 'apps/web/src/lib/assets/fonts';
for (const [pkg, input, output] of [
  [
    '@fontsource/alfa-slab-one',
    'alfa-slab-one-latin-400-normal.woff2',
    'alfa-slab-one-400.woff2',
  ],
  [
    '@fontsource/zilla-slab',
    'zilla-slab-latin-600-normal.woff2',
    'zilla-slab-600.woff2',
  ],
  [
    '@fontsource/zilla-slab',
    'zilla-slab-latin-700-normal.woff2',
    'zilla-slab-700.woff2',
  ],
  [
    '@fontsource-variable/libre-franklin',
    'libre-franklin-latin-wght-normal.woff2',
    'libre-franklin-variable.woff2',
  ],
]) {
  const pkgRoot = dirname(
    require.resolve(`${pkg}/package.json`, { paths: ['apps/web'] }),
  );
  await writeFile(
    join(root, output),
    await subset(await readFile(join(pkgRoot, 'files', input)), text, {
      targetFormat: 'woff2',
    }),
  );
  await copyFile(
    join(pkgRoot, 'LICENSE'),
    join(root, `${pkg.split('/')[1]}-OFL.txt`),
  );
}
