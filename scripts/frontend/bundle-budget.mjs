import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import {
  effectiveCsr,
  htmlLocalScripts,
  isForbiddenSource,
} from '../../apps/web/scripts/budget-utils.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const web = path.join(repo, 'apps/web');
const output = path.join(web, '.svelte-kit/output');
const require = createRequire(path.join(web, 'package.json'));
const viteRequire = createRequire(require.resolve('vite'));
const { init, parse } = viteRequire('es-module-lexer');
await init;
// Source maps are build metadata: inspect original module identities, never bundle text.
const build = spawnSync(
  'pnpm',
  ['--filter', '@fo/web', 'exec', 'vite', 'build', '--sourcemap'],
  { cwd: repo, stdio: ['ignore', 'ignore', 'inherit'] },
);
if (build.status !== 0)
  throw new Error('No se pudo generar el build con mapas de fuentes.');
const { manifest } = await import(
  pathToFileURL(path.join(output, 'server/manifest-full.js')).href
);
const clientManifest = JSON.parse(
  await readFile(path.join(output, 'client/.vite/manifest.json'), 'utf8'),
);
const entries = Object.values(clientManifest);
const vars = await readFile(path.join(web, '.dev.vars'), 'utf8');
const match = /^BETTER_AUTH_URL=http:\/\/127\.0\.0\.1:(\d+)$/m.exec(vars);
const number = match ? Number(match[1]) - 5200 : -1;
if (number < 0 || number > 99)
  throw new Error('Ejecuta dev-env.sh TNN antes de medir el presupuesto.');
const task = `T${String(number).padStart(2, '0')}`;
const port = 5400 + number;
const origin = `http://127.0.0.1:${port}`;
const { getPlatformProxy } = await import(
  pathToFileURL(require.resolve('wrangler')).href
);
const proxy = await getPlatformProxy({
  configPath: path.join(web, 'wrangler.jsonc'),
  persist: { path: path.join(web, '.wrangler/state/v3') },
  environment: '',
  remoteBindings: false,
  envFiles: [],
});
let postSlug, albumSlug;
try {
  postSlug = (
    await proxy.env.DB.prepare(
      "SELECT slug FROM post WHERE status = 'published' LIMIT 1",
    ).first()
  )?.slug;
  albumSlug = (
    await proxy.env.DB.prepare(
      "SELECT slug FROM album WHERE status = 'published' LIMIT 1",
    ).first()
  )?.slug;
} finally {
  await proxy.dispose();
}
await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once('error', () =>
    reject(new Error('El puerto de preview está ocupado.')),
  );
  probe.listen(port, '127.0.0.1', () => probe.close(resolve));
});
const preview = spawn(path.join(web, 'scripts/preview.sh'), [task], {
  cwd: repo,
  stdio: 'ignore',
  detached: true,
});
let exited = false;
preview.on('exit', () => {
  exited = true;
});
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (exited)
      throw new Error('No se pudo iniciar preview para medir el HTML.');
    try {
      const response = await fetch(origin);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      /* starting */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error('Preview no respondió para medir el HTML.');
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
    const csr = effectiveCsr(nodes);
    const files = new Set(
      csr
        ? [...manifest.client.imports, ...nodes.flatMap((node) => node.imports)]
        : [],
    );
    let routePath = route.id.replace(/\([^/]+\)\/?/g, '');
    if (routePath.includes('[slug]')) {
      const slug = routePath.includes('galeria') ? albumSlug : postSlug;
      if (!slug)
        throw new Error(
          `No hay datos para medir ${route.id}; ejecuta la semilla.`,
        );
      routePath = routePath.replace('[slug]', encodeURIComponent(slug));
    }
    const rest = /\[\.\.\.[^\]]+\]/.test(routePath);
    if (rest)
      routePath = routePath.replace(/\[\.\.\.[^\]]+\]/g, '__presupuesto-404');
    if (routePath.includes('['))
      throw new Error(`No hay ejemplo para medir ${route.id}.`);
    const response = await fetch(new URL(routePath || '/', origin));
    const provisional = /^\/\(public\)\/t\d{2}-[^/]+$/.test(route.id);
    if (!response.ok && !(response.status === 404 && (rest || provisional)))
      throw new Error(
        `No se pudo leer el HTML de ${route.id}: HTTP ${response.status}.`,
      );
    for (const file of htmlLocalScripts(await response.text(), response.url))
      files.add(file);
    const queue = [...files];
    let bytes = 0;
    while (queue.length) {
      const file = queue.pop();
      if (file.includes('..'))
        throw new Error('Ruta de JavaScript inválida en HTML.');
      const disk = path.join(output, 'client', file);
      const content = await readFile(disk);
      bytes += gzipSync(content).length;
      const entry = entries.find((item) => item.file === file);
      if (entry) {
        for (const key of entry.imports ?? []) {
          const dep = clientManifest[key]?.file;
          if (dep && !files.has(dep)) {
            files.add(dep);
            queue.push(dep);
          }
        }
      }
      let sources = [file];
      try {
        sources = JSON.parse(await readFile(`${disk}.map`, 'utf8')).sources;
      } catch (error) {
        // Rolldown emits this exact generated runtime without a source map.
        // Pin its bytes: a changed chunk must have a map or fail closed.
        const generatedRuntime =
          entry?.name === 'rolldown-runtime' &&
          createHash('sha256').update(content).digest('hex') ===
            'a48dc314a578fa826f7bf2a99d74dd7a1459021e1a723eaf44bf290ec0e676d6';
        // Vite emits this preload helper without a map; pin the current build's bytes.
        const generatedPreloadHelper =
          entry?.name === 'preload-helper' &&
          createHash('sha256').update(content).digest('hex') ===
            'e2faa62aa611967c75e29a5cd2cbc3c6d06a9a3086c8aaa99cb2bd8ae3015886';
        if (!generatedRuntime && !generatedPreloadHelper) {
          const [imports] = parse(content.toString());
          let rest = content.toString();
          for (const item of [...imports].reverse())
            rest = rest.slice(0, item.ss) + rest.slice(item.se);
          if (rest.replace(/[;\s]/g, '') !== '') throw error;
        }
      }
      if (sources.some((source) => isForbiddenSource(source))) {
        console.error(`${route.id}: dependencia prohibida en ${file}`);
        failed = true;
      }
      const [imports] = parse(content.toString());
      for (const item of imports) {
        if (item.d !== -1 || !item.n) continue;
        if (isForbiddenSource(`/${item.n}`)) {
          console.error(`${route.id}: dependencia prohibida ${item.n}`);
          failed = true;
        }
        if (!item.n.startsWith('.') && !item.n.startsWith('/')) continue;
        const dependency = new URL(item.n, `${origin}/${file}`);
        if (dependency.origin !== origin) continue;
        const dep = decodeURIComponent(dependency.pathname).replace(/^\/+/, '');
        if (!files.has(dep)) {
          files.add(dep);
          queue.push(dep);
        }
      }
    }
    const limit = route.id.includes('[slug]') ? 60 * 1024 : 0;
    console.log(
      `${route.id}: HTTP ${response.status}, ${bytes} bytes gzip (máximo ${limit})`,
    );
    if (bytes > limit) failed = true;
  }
  if (failed) process.exitCode = 1;
} finally {
  if (preview.pid) {
    try {
      process.kill(-preview.pid, 'SIGTERM');
    } catch {
      /* exited */
    }
  }
  if (!exited) await new Promise((resolve) => preview.once('exit', resolve));
  spawnSync('node', [path.join(web, 'scripts/restore-preview.mjs')], {
    stdio: 'inherit',
  });
}
