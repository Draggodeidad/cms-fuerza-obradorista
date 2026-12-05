import { rename, rmdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const lock = fileURLToPath(
  new URL('../.wrangler/preview-lock/', import.meta.url),
);
const backup = `${lock}/dev-vars`;
const vars = fileURLToPath(new URL('../.dev.vars', import.meta.url));
if (process.argv[2] === '--watch') {
  const pid = Number(process.argv[3]);
  if (!Number.isInteger(pid) || pid <= 1) process.exit(1);
  while (true) {
    try {
      process.kill(pid, 0);
    } catch {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
try {
  await rename(backup, vars);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
try {
  await rmdir(lock);
} catch (error) {
  if (error.code !== 'ENOENT' && error.code !== 'ENOTEMPTY') throw error;
}
