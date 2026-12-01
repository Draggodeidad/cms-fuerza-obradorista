import { JSDOM } from 'jsdom';

const forbidden =
  /(?:^|\/)(?:@tiptap(?:\+|\/)|zod(?:@|\/|$)|better-auth(?:@|\/|$)|src\/lib\/components\/admin(?:\/|$))/i;
export function isForbiddenSource(source) {
  return forbidden.test(source.replaceAll('\\', '/'));
}
export function effectiveCsr(nodes) {
  return nodes.reduce(
    (value, node) => node.universal?.csr ?? node.server?.csr ?? value,
    true,
  );
}
export function htmlLocalScripts(html, url) {
  const document = new JSDOM(html).window.document;
  const origin = new URL(url).origin;
  return [
    ...document.querySelectorAll(
      'script[src],link[rel~="modulepreload"][href]',
    ),
  ].flatMap((element) => {
    const target = new URL(
      element.getAttribute('src') ?? element.getAttribute('href'),
      url,
    );
    return target.origin === origin
      ? [decodeURIComponent(target.pathname).replace(/^\/+/, '')]
      : [];
  });
}
