import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const args = process.argv.slice(2);
const task =
  args.find((a) => /^T\d{2}$/.test(a)) ?? process.env.FO_TASK ?? 'T60';
const attemptsArg = args.find((a) => a.startsWith('--attempts='));
const attempts = attemptsArg ? Number(attemptsArg.split('=')[1]) : 5;
const valid =
  /^T\d{2}$/.test(task) && Number.isInteger(attempts) && attempts >= 1;
const port = valid ? 5200 + Number(task.slice(1)) : 0;
const viteCache = path.join(root, 'apps/web/node_modules/.vite');
const generatedApp = path.join(root, 'apps/web/node_modules/$app');
const routes = [
  '/',
  '/notas',
  '/galeria',
  '/aviso-de-privacidad',
  '/admin/login',
  '/admin/inicio',
  '/admin/notas',
  '/dev/ui',
];
const signatures =
  /TypeError:|\[TSCONFIG_ERROR\]|500 GET |Failed to run dependency scan|optimized dependencies changed\. reloading/gi;
const controller = new AbortController();
let interrupted;
let child;

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    interrupted ??= signal;
    controller.abort();
    if (child?.pid) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch {
        /* already stopped */
      }
    }
  });
}

function portIsFree() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') resolve(false);
      else reject(error);
    });
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
  });
}

async function waitReady(server, logFile, spawnFailure) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (controller.signal.aborted)
      throw new Error(`Interrumpido por ${interrupted}`);
    if (
      spawnFailure() ||
      server.exitCode !== null ||
      server.signalCode !== null
    )
      throw new Error('El servidor hijo terminó antes de estar listo');
    const log = fs.readFileSync(logFile, 'utf8');
    if (/VITE\s+v[^\n]*\s+ready in/i.test(log)) return;
    await delay(100);
  }
  throw new Error('Tiempo de espera agotado esperando la señal de Vite');
}

async function stopServer(server) {
  if (!server?.pid) return;
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    /* already stopped */
  }
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    try {
      process.kill(-server.pid, 0);
    } catch {
      return;
    }
    await delay(100);
  }
  try {
    process.kill(-server.pid, 'SIGKILL');
  } catch {
    /* already stopped */
  }
}

async function run() {
  if (!valid)
    throw new Error(
      'Uso: node scripts/frontend/check-cold-start.mjs [TNN] [--attempts=5]',
    );
  for (let i = 1; i <= attempts; i += 1) {
    if (controller.signal.aborted)
      throw new Error(`Interrumpido por ${interrupted}`);
    if (!(await portIsFree()))
      throw new Error(`El puerto ${port} ya está ocupado`);
    fs.rmSync(viteCache, { recursive: true, force: true });
    fs.rmSync(generatedApp, { recursive: true, force: true });
    const logFile =
      process.env.FO_E2E_SERVER_LOG ||
      path.join(os.tmpdir(), `fo-cold-start-${task}-${process.pid}-${i}.log`);
    const out = fs.openSync(logFile, 'w');
    let failure;
    try {
      child = spawn(path.join(root, 'scripts/frontend/dev.sh'), [task], {
        cwd: root,
        stdio: ['ignore', out, out],
        detached: true,
      });
      let spawnError;
      child.on('error', (error) => {
        spawnError = error;
      });
      await waitReady(child, logFile, () => spawnError);
      const results = await Promise.all(
        routes.map(async (route) => {
          const res = await fetch(`http://127.0.0.1:${port}${route}`, {
            redirect: 'manual',
            signal: controller.signal,
          });
          return { route, status: res.status };
        }),
      );
      if (results.some((result) => result.status !== 200)) {
        failure = `Respuestas inesperadas: ${JSON.stringify(results.filter((result) => result.status !== 200))}`;
      }
    } catch (error) {
      failure = interrupted ? `Interrumpido por ${interrupted}` : error.message;
    } finally {
      await stopServer(child);
      child = undefined;
      fs.closeSync(out);
      const matches = [
        ...new Set(fs.readFileSync(logFile, 'utf8').match(signatures) ?? []),
      ];
      if (matches.length)
        failure = [failure, `Firmas detectadas: ${matches.join(', ')}`]
          .filter(Boolean)
          .join('; ');
      if (!process.env.FO_E2E_SERVER_LOG) fs.rmSync(logFile, { force: true });
      if (!(await portIsFree()))
        failure = [
          failure,
          `El puerto ${port} sigue ocupado después de la limpieza`,
        ]
          .filter(Boolean)
          .join('; ');
      if (interrupted && !failure?.includes(`Interrumpido por ${interrupted}`))
        failure = [failure, `Interrumpido por ${interrupted}`]
          .filter(Boolean)
          .join('; ');
    }
    if (failure) throw new Error(`Intento ${i}/${attempts} falló: ${failure}`);
    console.log(
      `Intento ${i}/${attempts} correcto: ${routes.length} rutas 200`,
    );
  }
}

try {
  await run();
} catch (error) {
  console.error(error.message);
  process.exitCode =
    interrupted === 'SIGINT' ? 130 : interrupted === 'SIGTERM' ? 143 : 1;
}
