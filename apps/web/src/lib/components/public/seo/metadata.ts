/** Serialize JSON-LD safely for inclusion in an HTML script element. */
export function serializeJsonLd(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) throw new TypeError('JSON-LD inválido');
  return json.replace(/[<>&\u2028\u2029]/g, (character) => {
    const escapes: Record<string, string> = {
      '<': '\\u003c',
      '>': '\\u003e',
      '&': '\\u0026',
      '\u2028': '\\u2028',
      '\u2029': '\\u2029',
    };
    return escapes[character]!;
  });
}

export interface MetadataInput {
  title: string;
  description: string;
  canonical: string;
  siteName: string;
  image?: string | null;
  type?: 'website' | 'article';
}

export function metadata(input: MetadataInput) {
  return {
    ...input,
    type: input.type ?? 'website',
    twitterCard: input.image ? 'summary_large_image' : 'summary',
  };
}
