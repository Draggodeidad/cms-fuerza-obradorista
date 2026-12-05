export function finiteMetric(value, name, route) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Lighthouse no midió ${name} en ${route}.`);
  }
  return value;
}
