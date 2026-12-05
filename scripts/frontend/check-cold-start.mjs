import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const args = process.argv.slice(2);
const task =
  args.find((a) => /^T\d{2}$/.test(a)) ?? process.env.FO_TASK ?? 'T60';
const attemptsArg = args.find((a) => a.startsWith('--attempts='));
const attempts = attemptsArg ? Number(attemptsArg.split('=')[1]) : 5;
if (!/^T\d{2}$/.test(task) || !Number.isInteger(attempts) || attempts < 1) {
  console.error(
    'Uso: node scripts/frontend/check-cold-start.mjs [TNN] [--attempts=5]',
  );
  process.exit(2);
}

const port = 5200 + Number(task.slice(1));
const viteCache = path.join(root, 'apps/web/node_modules/.vite');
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

function waitPort(targetPort, timeoutMs = 30_000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryConnect = () => {
      const sock = net.connect(targetPort, '127.0.0.1');
      sock.once('connect', () => {
        sock.destroy();
        resolve();
      });
      sock.once('error', () => {
        sock.destroy();
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timeout esperando puerto ${targetPort}`));
        } else {
          setTimeout(tryConnect, 100);
        }
      });
    };
    tryConnect();
  });
}

async function stopServer(child) {
  if (child.exitCode !== null) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    return;
  }
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        /* already exited */
      }
      resolve();
    }, 5_000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

for (let i = 1; i <= attempts; i += 1) {
  fs.rmSync(viteCache, { recursive: true, force: true });
  const logFile =
    process.env.FO_E2E_SERVER_LOG ||
    path.join(os.tmpdir(), `fo-cold-start-${task}-${i}.log`);
  const out = fs.openSync(logFile, 'w');
  const child = spawn(path.join(root, 'scripts/frontend/dev.sh'), [task], {
    cwd: root,
    stdio: ['ignore', out, out],
    detached: true,
  });

  try {
    await waitPort(port);
    const results = await Promise.all(
      routes.map(async (route) => {
        const res = await fetch(`http://127.0.0.1:${port}${route}`, {
          redirect: 'manual',
        });
        return { route, status: res.status };
      }),
    );
    await stopServer(child);
    fs.closeSync(out);

    const bad = results.filter((r) => r.status !== 200);
    const log = fs.readFileSync(logFile, 'utf8');
    const hasTraceError = /TypeError:|\[TSCONFIG_ERROR\]|500 GET /.test(log);

    if (bad.length > 0 || hasTraceError) {
      console.error(`Intento ${i}/${attempts} falló:`, JSON.stringify(results));
      if (hasTraceError) console.error(log);
      process.exit(1);
    }
    console.log(
      `Intento ${i}/${attempts} correcto: ${results.length} rutas 200`,
    );
  } finally {
    await stopServer(child);
    if (!process.env.FO_E2E_SERVER_LOG) {
      fs.rmSync(logFile, { force: true });
    }
  }
}
