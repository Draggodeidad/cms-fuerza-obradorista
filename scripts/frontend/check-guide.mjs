import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const guide = path.join(root, 'docs/guia-del-panel.md');
const imageDir = path.join(root, 'docs/guia-del-panel');
const sections = [
  'Entrar',
  'Verificación en dos pasos',
  'Notas',
  'Publicaciones de redes en una nota',
  'Álbumes',
  'Imágenes',
  'Redes sociales',
  'Datos del sitio',
  'Usuarios',
  'Bitácora',
  'Qué hago si…',
];

try {
  const source = await readFile(guide, 'utf8');
  let fenced = false;
  let fenceChar = '';
  let fenceLength = 0;
  const visible = source
    .split('\n')
    .map((line) => {
      const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (match && !fenced) {
        fenced = true;
        fenceChar = match[1][0];
        fenceLength = match[1].length;
        return '';
      }
      if (
        match &&
        fenced &&
        match[1][0] === fenceChar &&
        match[1].length >= fenceLength
      ) {
        fenced = false;
        return '';
      }
      return fenced ? '' : line;
    })
    .join('\n');
  const headings = new Set(
    [...visible.matchAll(/^##\s+(.+?)\s*#*\s*$/gm)].map((m) => m[1]),
  );
  const errors = sections
    .filter((section) => !headings.has(section))
    .map((s) => `Falta la sección: ${s}`);
  const banned = visible.match(/\b(?:slug|media|embed)\b/gi);
  if (banned) errors.push(`Término vetado: ${banned.join(', ')}`);
  const images = [...visible.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  for (const [, alt, target] of images) {
    if (!alt.trim()) errors.push(`Imagen sin texto alternativo: ${target}`);
    const resolved = path.resolve(path.dirname(guide), target.trim());
    try {
      const actual = await realpath(resolved);
      const allowed = await realpath(imageDir);
      if (!actual.startsWith(`${allowed}${path.sep}`))
        throw new Error('fuera de la carpeta');
    } catch {
      errors.push(
        `Imagen inexistente o fuera de docs/guia-del-panel/: ${target}`,
      );
    }
  }
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else {
    console.log(
      `Guía válida: ${sections.length} secciones y ${images.length} imágenes.`,
    );
  }
} catch (error) {
  console.error(`No se pudo comprobar la guía: ${error.message}`);
  process.exitCode = 1;
}
