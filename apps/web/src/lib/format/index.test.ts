import { describe, expect, it } from 'vitest';
import {
  eventDateToUtc,
  formatDate,
  formatDateRange,
  formatFileSize,
  formatRelativeDate,
  localToUtc,
  utcToLocal,
} from './index';

describe('formatos locales', () => {
  it('conserva la fecha del evento en Ciudad de México', () => {
    expect(eventDateToUtc('2026-11-30')).toBe('2026-11-30T06:00:00.000Z');
    expect(formatDate('2026-11-30T06:00:00Z')).toContain(
      '30 de noviembre de 2026',
    );
    expect(utcToLocal(localToUtc('2026-11-30T14:30'))).toBe('2026-11-30T14:30');
    expect(() => localToUtc('2026-02-30T00:00')).toThrow();
  });
  it('formatea rangos, fechas relativas y tamaños', () => {
    expect(
      formatDateRange('2026-11-30T06:00:00Z', '2026-12-01T06:00:00Z'),
    ).toContain('2026');
    expect(
      formatRelativeDate('2026-12-01T06:00:00Z', '2026-11-30T06:00:00Z'),
    ).toBe('mañana');
    expect(
      formatRelativeDate('2026-12-01T06:10:00Z', '2026-12-01T05:50:00Z'),
    ).toBe('mañana');
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });
});
