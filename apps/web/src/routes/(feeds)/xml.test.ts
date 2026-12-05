import { describe, expect, it } from 'vitest';
import { escapeXml } from './xml';

describe('escapeXml', () => {
  it('removes invalid XML 1.0 characters and preserves valid characters', () => {
    expect(escapeXml('\u0000\u0001\u000b\ufffe\ud800😀\t\n\r')).toBe(
      '😀\t\n\r',
    );
  });

  it('escapes all five XML metacharacters', () => {
    expect(escapeXml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&apos;');
  });
});
