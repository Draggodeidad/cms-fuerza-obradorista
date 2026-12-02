/** Normaliza los parámetros antes de solicitar una página a la API. */
export function normalizePagination(params: Pick<URLSearchParams, 'get'>) {
  const integer = (
    value: string | null,
    fallback: number,
    max = Number.MAX_SAFE_INTEGER,
  ) => {
    if (!value || !/^[0-9]+$/.test(value)) return fallback;
    const n = Number(value);
    return Number.isSafeInteger(n) && n >= 1 && n <= max ? n : fallback;
  };
  return {
    page: integer(params.get('page'), 1),
    pageSize: integer(params.get('pageSize'), 20, 50),
  };
}
