import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const script = resolve('scripts/backup-d1.sh');
const canary = 'SQL_CANARY_PRIVATE';
const secret = 'TOKEN_CANARY_PRIVATE';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'backup-test-'));
  const bin = join(root, 'bin');
  const temp = join(root, 'temp');
  mkdirSync(bin);
  mkdirSync(temp);
  const recipient = join(root, 'recipient');
  writeFileSync(recipient, `age1${'q'.repeat(58)}\n`);
  writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env bash
if [[ "\${FAKE_MODE:-}" == signal ]]; then touch "$RUNNER_TEMP/started"; sleep 2; fi
printf '%s %s\\n' '${canary}' "$CLOUDFLARE_API_TOKEN"
if [[ "\${FAKE_MODE:-}" == export ]]; then exit 1; fi
while [[ $# -gt 0 ]]; do if [[ "$1" == --output ]]; then shift; printf '%s' '${canary}' > "$1"; break; fi; shift; done
`, { mode: 0o755 });
  writeFileSync(join(bin, 'age'), `#!/usr/bin/env bash
out=''
while [[ $# -gt 0 ]]; do if [[ "$1" == -o ]]; then shift; out="$1"; fi; shift; done
if [[ "\${FAKE_MODE:-}" == preflight ]] || { [[ "\${FAKE_MODE:-}" == encrypt ]] && [[ "$out" != *test.age ]]; }; then printf '%s' '${canary}'; exit 1; fi
printf encrypted > "$out"
`, { mode: 0o755 });
  const output = join(root, 'backup.sql.age');
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, RUNNER_TEMP: temp,
    BACKUP_ENVIRONMENT: 'staging', BACKUP_RECIPIENT_FILE: recipient, BACKUP_OUTPUT: output,
    GITHUB_OUTPUT: join(root, 'github-output'),
    CLOUDFLARE_API_TOKEN: secret };
  return { root, temp, recipient, output, env, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

function run(env) { return spawnSync('bash', [script], { env, encoding: 'utf8' }); }
function checkSafe(result, f) {
  assert.ok(!`${result.stdout}${result.stderr}`.includes(canary));
  assert.ok(!`${result.stdout}${result.stderr}`.includes(secret));
  assert.deepEqual(readdirSync(f.temp).filter((name) => name !== 'started'), []);
}

test('éxito conserva solo ciphertext sin revelar SQL ni token', () => {
  const f = fixture();
  try {
    const result = run(f.env);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(f.output, 'utf8'), 'encrypted');
    assert.equal(readFileSync(f.env.GITHUB_OUTPUT, 'utf8'), `path=${f.output}\n`);
    checkSafe(result, f);
  } finally { f.cleanup(); }
});

test('preflight rechaza entorno o recipient inválidos antes del export', () => {
  for (const variant of ['empty', 'invalid', 'missing', 'malformed', 'preflight']) {
    const f = fixture();
    try {
      if (variant === 'empty') f.env.BACKUP_ENVIRONMENT = '';
      if (variant === 'invalid') f.env.BACKUP_ENVIRONMENT = 'otro';
      if (variant === 'missing') rmSync(f.recipient);
      if (variant === 'malformed') writeFileSync(f.recipient, 'age1incorrecto\n');
      if (variant === 'preflight') f.env.FAKE_MODE = variant;
      const result = run(f.env);
      assert.notEqual(result.status, 0, variant);
      assert.equal(existsSync(f.output), false);
      checkSafe(result, f);
    } finally { f.cleanup(); }
  }
});

test('errores de exportación o cifrado limpian todo', () => {
  for (const mode of ['export', 'encrypt']) {
    const f = fixture();
    try {
      const result = run({ ...f.env, FAKE_MODE: mode });
      assert.notEqual(result.status, 0, mode);
      assert.equal(existsSync(f.output), false);
      checkSafe(result, f);
    } finally { f.cleanup(); }
  }
});

test('TERM limpia el directorio temporal y no deja ciphertext', async () => {
  const f = fixture();
  try {
    const child = spawn('bash', [script], { env: { ...f.env, FAKE_MODE: 'signal' } });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', (data) => { stdout += data; });
    child.stderr.on('data', (data) => { stderr += data; });
    const result = new Promise((resolveResult, reject) => {
      child.on('error', reject);
      child.on('close', (status) => resolveResult({ status, stdout, stderr }));
    });
    for (let i = 0; i < 100 && !existsSync(join(f.temp, 'started')); i++) {
      await new Promise((resolveWait) => setTimeout(resolveWait, 20));
    }
    assert.ok(existsSync(join(f.temp, 'started')));
    child.kill('SIGTERM');
    const ended = await result;
    assert.notEqual(ended.status, 0);
    assert.equal(existsSync(f.output), false);
    checkSafe(ended, f);
  } finally { f.cleanup(); }
});

test('workflow restringe disparadores, permisos y artifact', async (t) => {
  const { createRequire } = await import('node:module');
  const pnpmStore = resolve('node_modules/.pnpm');
  const yamlPackage = readdirSync(pnpmStore).find((name) => /^yaml@/.test(name));
  if (!yamlPackage) {
    t.skip('Parser YAML transitivo no instalado');
    return;
  }
  const require = createRequire(import.meta.url);
  const yaml = require(join(pnpmStore, yamlPackage, 'node_modules/yaml'));
  const workflow = yaml.parse(readFileSync('.github/workflows/backup-d1.yml', 'utf8'));
  assert.equal(workflow.on.schedule[0].cron, '17 9 * * 0');
  assert.deepEqual(workflow.on.workflow_dispatch.inputs.environment.options, ['staging', 'production']);
  assert.equal(workflow.on.workflow_dispatch.inputs.environment.default, 'staging');
  const rejection = workflow.jobs.production_not_ready;
  assert.equal(rejection.if.trim(), "github.event_name == 'workflow_dispatch' && inputs.environment == 'production' && vars.PRODUCTION_READY != 'true'");
  assert.equal(rejection.environment, undefined);
  assert.doesNotMatch(JSON.stringify(rejection), /secrets\./);
  assert.ok(rejection.steps.some((step) => /exit 1/.test(step.run ?? '')));
  const job = workflow.jobs.backup;
  assert.match(job.if, /github\.ref == 'refs\/heads\/main'/);
  assert.match(job.if, /github\.event_name == 'schedule' && vars\.BACKUP_PRODUCTION_ENABLED == 'true'/);
  assert.match(job.if, /inputs\.environment == 'production' && vars\.PRODUCTION_READY == 'true'/);
  assert.match(job.if, /inputs\.environment == 'staging'/);
  assert.equal(job.environment, 'backup');
  assert.match(job.concurrency.group, /^cloudflare-/);
  assert.equal(job.concurrency['cancel-in-progress'], false);
  assert.match(workflow.jobs.disabled.if, /vars\.BACKUP_PRODUCTION_ENABLED != 'true'/);
  const upload = job.steps.find((step) => step.uses?.startsWith('actions/upload-artifact@'));
  assert.equal(upload.with.path, '${{ steps.export.outputs.path }}');
  assert.equal(upload.with['if-no-files-found'], 'error');
  assert.equal(upload.with['retention-days'], 90);
  assert.match(job.steps.find((step) => step.id === 'export').env.BACKUP_OUTPUT, /\.sql\.age$/);
});
