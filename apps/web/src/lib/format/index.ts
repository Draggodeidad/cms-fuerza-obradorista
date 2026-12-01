const timeZone = 'America/Mexico_City';
const locale = 'es-MX';

type DateInput = Date | string | number;

export function formatDate(value: DateInput): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone,
  }).format(new Date(value));
}

export function formatDateRange(start: DateInput, end: DateInput): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone,
  }).formatRange(new Date(start), new Date(end));
}

export function formatRelativeDate(
  value: DateInput,
  now: DateInput = new Date(),
): string {
  const localDay = (input: DateInput) => {
    const date = parts(new Date(input));
    return Date.UTC(
      Number(date.year),
      Number(date.month) - 1,
      Number(date.day),
    );
  };
  const days = (localDay(value) - localDay(now)) / 86_400_000;
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    days,
    'day',
  );
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0)
    throw new RangeError('Tamaño inválido');
  if (bytes < 1024) return `${bytes} B`;
  const unit = bytes < 1024 ** 2 ? 'KB' : bytes < 1024 ** 3 ? 'MB' : 'GB';
  const divisor = unit === 'KB' ? 1024 : unit === 'MB' ? 1024 ** 2 : 1024 ** 3;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / divisor)} ${unit}`;
}

function parts(value: Date): Record<string, string> {
  return Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(value)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );
}

export function utcToLocal(value: DateInput): string {
  const p = parts(new Date(value));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function localToUtc(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))
    throw new RangeError('Fecha local inválida');
  const target = Date.parse(`${value}:00Z`);
  if (
    !Number.isFinite(target) ||
    new Date(target).toISOString().slice(0, 16) !== value
  )
    throw new RangeError('Fecha local inválida');
  let instant = target;
  for (let i = 0; i < 3; i++) {
    const p = parts(new Date(instant));
    const observed = Date.parse(
      `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`,
    );
    instant += target - observed;
  }
  if (utcToLocal(instant) !== value)
    throw new RangeError('La hora local no existe');
  return new Date(instant).toISOString();
}

export function eventDateToUtc(date: string): string {
  return localToUtc(`${date}T00:00`);
}

export function formatEventDate(value: DateInput): string {
  return formatDate(value);
}
