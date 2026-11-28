import { spawnSync } from 'node:child_process';

// pnpm forwards a literal separator in `test -- <file>`; Vitest needs the filter.
const args = process.argv.slice(2).filter((arg) => arg !== '--');
const result = spawnSync('vitest', ['run', ...args], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
