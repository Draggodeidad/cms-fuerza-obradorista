import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseConfigFileTextToJson } from 'typescript';

const variables = [
  'PUBLIC_SITE_URL',
  'BETTER_AUTH_URL',
  'TURNSTILE_SITE_KEY',
  'MEDIA_BASE_URL',
];
const urlVariables = ['PUBLIC_SITE_URL', 'BETTER_AUTH_URL', 'MEDIA_BASE_URL'];
const failure =
  'Configuración de despliegue inválida: revisa el entorno, el build y los rellenos pendientes.';

function requireValid(condition) {
  if (!condition) throw new Error(failure);
}

function readConfig(path) {
  const parsed = parseConfigFileTextToJson(path, readFileSync(path, 'utf8'));
  requireValid(
    !parsed.error && parsed.config && typeof parsed.config === 'object',
  );
  return parsed.config;
}

function isOrigin(value) {
  const url = new URL(value);
  return url.protocol === 'https:' && url.origin === value;
}

// Only public configuration is read: never load .dev.vars or Wrangler's secret loaders.
export function verifyDeployConfig({
  root = process.cwd(),
  env,
  allowPlaceholders = false,
} = {}) {
  requireValid(env === 'staging' || env === 'production');
  const worker =
    env === 'staging' ? 'fuerza-obradorista-staging' : 'fuerza-obradorista';
  const bucket =
    env === 'staging'
      ? 'fuerza-obradorista-media-staging'
      : 'fuerza-obradorista-media';
  const web = resolve(root, 'apps/web');
  const expected = readConfig(resolve(web, 'wrangler.jsonc')).env?.[env];
  requireValid(expected?.name === worker);

  // Resolve configPath relative to the redirect, just as the adapter writes it.
  const redirectPath = resolve(web, '.wrangler/deploy/config.json');
  const redirect = readConfig(redirectPath);
  requireValid(
    typeof redirect.configPath === 'string' && redirect.configPath.length > 0,
  );
  const outputPath = resolve(dirname(redirectPath), redirect.configPath);
  const output = readConfig(outputPath);
  requireValid(output.name === worker);

  requireValid(output.d1_databases?.length === 1);
  const db = output.d1_databases[0];
  requireValid(db.binding === 'DB' && db.database_name === worker);
  requireValid(typeof db.database_id === 'string');
  requireValid(
    /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(db.database_id),
  );
  requireValid(
    db.database_id ===
      expected.d1_databases?.find((binding) => binding.binding === 'DB')
        ?.database_id,
  );
  requireValid(output.r2_buckets?.length === 1);
  requireValid(
    output.r2_buckets[0].binding === 'MEDIA' &&
      output.r2_buckets[0].bucket_name === bucket,
  );

  requireValid(
    output.vars && Object.keys(output.vars).length === variables.length,
  );
  for (const variable of variables) {
    requireValid(
      typeof output.vars[variable] === 'string' &&
        output.vars[variable].trim().length > 0,
    );
    requireValid(output.vars[variable] === expected.vars?.[variable]);
  }
  for (const variable of urlVariables) {
    requireValid(isOrigin(output.vars[variable]));
    requireValid(output.vars[variable] === output.vars.PUBLIC_SITE_URL);
  }
  if (env === 'staging')
    requireValid(output.vars.TURNSTILE_SITE_KEY === '1x00000000000000000000AA');

  requireValid(output.workers_dev === true && output.preview_urls === false);
  requireValid(output.assets?.binding === 'ASSETS');
  requireValid(
    JSON.stringify(output.assets.run_worker_first) ===
      JSON.stringify(['/api/*', '/media/*']),
  );
  requireValid(
    typeof output.main === 'string' &&
      statSync(resolve(dirname(outputPath), output.main)).isFile(),
  );
  requireValid(typeof output.assets.directory === 'string');
  requireValid(
    statSync(
      resolve(dirname(outputPath), output.assets.directory),
    ).isDirectory(),
  );

  const pending = [db.database_id, ...Object.values(output.vars)].some(
    (value) => /00000000-|example\.invalid|REEMPLAZAR/i.test(value),
  );
  requireValid(!pending || allowPlaceholders === true);
  return { env, worker, pending };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    requireValid(process.argv.length === 2);
    const result = verifyDeployConfig({
      env: process.env.DEPLOY_ENV,
      allowPlaceholders: process.env.DEPLOY_ALLOW_PLACEHOLDERS === 'true',
    });
    if (result.pending)
      console.warn(
        `Pendiente: ${result.env} (${result.worker}) conserva rellenos.`,
      );
    else console.log(`Configuración válida: ${result.env} (${result.worker}).`);
  } catch {
    // Do not print parser, filesystem or URL errors: they can contain configuration values.
    console.error(failure);
    process.exitCode = 1;
  }
}
