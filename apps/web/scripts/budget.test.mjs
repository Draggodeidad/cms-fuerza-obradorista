import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finiteMetric } from './lighthouse-metrics.mjs';
import {
  effectiveCsr,
  htmlLocalScripts,
  isForbiddenSource,
} from './budget-utils.mjs';

test('usa precedencia universal y servidor de cada nodo', () => {
  assert.equal(effectiveCsr([{ server: { csr: false } }]), false);
  assert.equal(
    effectiveCsr([{ universal: { csr: true }, server: { csr: false } }]),
    true,
  );
  assert.equal(
    effectiveCsr([{ universal: { csr: false } }, { server: { csr: true } }]),
    true,
  );
});
test('cuenta recursos locales incluso con CSR desactivado', () => {
  const html =
    '<script src="/test.js"></script><link rel="modulepreload" href="/chunk.js"><script src="https://otro.invalid/a.js"></script>';
  assert.deepEqual(htmlLocalScripts(html, 'http://127.0.0.1:5402/'), [
    'test.js',
    'chunk.js',
  ]);
});
test('identifica módulos por ruta y no confunde zodiaco con zod', () => {
  assert.equal(isForbiddenSource('/src/zodiaco.ts'), false);
  assert.equal(isForbiddenSource('/zod'), true);
  assert.equal(
    isForbiddenSource('/node_modules/.pnpm/zod@4/node_modules/zod/index.js'),
    true,
  );
  assert.equal(
    isForbiddenSource('/src/lib/components/admin/widget.svelte'),
    true,
  );
});

test('Lighthouse rechaza métricas y puntuaciones ausentes o no finitas', () => {
  for (const value of [undefined, null, NaN, Infinity])
    assert.throws(
      () => finiteMetric(value, 'LCP', '/'),
      /Lighthouse no midió LCP/,
    );
  assert.equal(finiteMetric(0, 'CLS', '/'), 0);
});
