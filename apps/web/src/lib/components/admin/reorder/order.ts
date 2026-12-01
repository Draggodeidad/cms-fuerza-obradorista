/** Keep a preferred order while replacing data with the latest external snapshot. */
export function reconcile<T extends { id: string }>(
  preferred: T[],
  incoming: T[],
): T[] {
  const latest = new Map(incoming.map((item) => [item.id, item]));
  const result: T[] = [];
  for (const item of preferred) {
    const updated = latest.get(item.id);
    if (updated) {
      result.push(updated);
      latest.delete(item.id);
    }
  }
  result.push(...latest.values());
  return result;
}
