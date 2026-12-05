import { describe, expect, it } from 'vitest';
import { cleanPastedHTML } from './engine';

describe('paste cleaning', () => {
  it('removes active content, remote images, styles and unsafe links', () => {
    const output = cleanPastedHTML(
      '<p style="mso-x:1">Hola <b>mundo</b><o:p>!</o:p><script>alert(1)</script><img src="https://example.org/a"><a href="javascript:alert(1)">mal</a><span style="' +
        'color:red">bien</span></p>',
    );
    expect(output).toContain('<b>mundo</b>');
    expect(output).toContain('mal');
    expect(output).not.toMatch(/style=|script|img|javascript/i);
  });
});
