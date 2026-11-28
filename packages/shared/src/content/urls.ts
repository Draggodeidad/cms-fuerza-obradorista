/** URL parsers normalize some controls/backslashes; reject them before parsing. */
export function hasUnsafeUrlCharacters(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code < 32 || code === 127 || /[\s\\]/u.test(character)) return true;
  }
  return false;
}
