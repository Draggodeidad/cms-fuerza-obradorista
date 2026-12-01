/** Extend Kit's policy without discarding its per-response nonces or hashes. */
export function surfaceCsp(
  policy: string,
  panel: boolean,
  mediaBaseUrl: string,
): string {
  let mediaOrigin: string | undefined;
  try {
    const url = new URL(mediaBaseUrl);
    if (url.protocol === 'https:' || url.protocol === 'http:')
      mediaOrigin = url.origin;
  } catch {
    /* Ignore an invalid optional origin. */
  }
  const additions: Record<string, string[]> = {
    'script-src': panel ? ['https://challenges.cloudflare.com'] : [],
    'frame-src': panel ? ['https://challenges.cloudflare.com'] : [],
    'connect-src': panel ? ['https://challenges.cloudflare.com'] : [],
    'img-src': [
      ...(panel ? ['data:', 'blob:'] : []),
      ...(mediaOrigin ? [mediaOrigin] : []),
    ],
  };
  return policy
    .split(';')
    .map((part) => {
      const trimmed = part.trim();
      const directive = trimmed.split(/\s+/, 1)[0];
      const extra = directive ? additions[directive] : undefined;
      return extra?.length ? `${trimmed} ${extra.join(' ')}` : trimmed;
    })
    .filter(Boolean)
    .join('; ');
}
