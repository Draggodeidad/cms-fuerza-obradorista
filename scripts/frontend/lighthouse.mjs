import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { finiteMetric } from '../../apps/web/scripts/lighthouse-metrics.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(path.join(root, 'apps/web/package.json'));
const lighthouse = (
  await import(pathToFileURL(require.resolve('lighthouse')).href)
).default;
const chromeLauncher = await import(
  pathToFileURL(require.resolve('chrome-launcher')).href
);
const task = process.argv[2];
if (!/^T\d{2}$/.test(task ?? ''))
  throw new Error('Indica TNN y rutas locales.');
const urls = process.argv.slice(3);
if (!urls.length) urls.push('/');
const port = 5400 + Number(task.slice(1));
const chrome = await chromeLauncher.launch({
  chromeFlags: ['--headless', '--disable-dev-shm-usage'],
});
const results = [];
try {
  for (const route of urls) {
    if (!route.startsWith('/') || route.startsWith('//'))
      throw new Error('Solo se aceptan rutas locales.');
    const runs = [];
    for (let i = 0; i < 3; i++) {
      const report = await lighthouse(`http://127.0.0.1:${port}${route}`, {
        port: chrome.port,
        logLevel: 'error',
        onlyCategories: [
          'performance',
          'accessibility',
          'best-practices',
          'seo',
        ],
        skipAudits: ['is-crawlable'],
      });
      if (!report?.lhr) throw new Error('Lighthouse no devolvió un informe.');
      const { categories, audits } = report.lhr;
      const finite = (value, name) => finiteMetric(value, name, route);
      runs.push({
        performance:
          finite(categories?.performance?.score, 'rendimiento') * 100,
        accessibility:
          finite(categories?.accessibility?.score, 'accesibilidad') * 100,
        bestPractices:
          finite(categories?.['best-practices']?.score, 'buenas prácticas') *
          100,
        seo: finite(categories?.seo?.score, 'SEO') * 100,
        lcp: finite(audits?.['largest-contentful-paint']?.numericValue, 'LCP'),
        cls: finite(audits?.['cumulative-layout-shift']?.numericValue, 'CLS'),
      });
    }
    const median = (key) =>
      runs.map((run) => run[key]).sort((a, b) => a - b)[1];
    const result = {
      route,
      performance: median('performance'),
      accessibility: median('accessibility'),
      bestPractices: median('bestPractices'),
      seo: median('seo'),
      lcp: median('lcp'),
      cls: median('cls'),
    };
    results.push(result);
  }
} finally {
  await chrome.kill();
}
const directory = path.join(root, 'specs/004-frontend-mvp/evidence', task);
await mkdir(directory, { recursive: true });
await writeFile(
  path.join(directory, 'lighthouse.json'),
  `${JSON.stringify(results, null, 2)}\n`,
);
console.log(JSON.stringify(results, null, 2));
if (
  results.some(
    (result) =>
      ['performance', 'accessibility', 'bestPractices', 'seo'].some(
        (key) => result[key] < 90,
      ) ||
      result.lcp >= 2500 ||
      result.cls >= 0.1,
  )
)
  process.exitCode = 1;
