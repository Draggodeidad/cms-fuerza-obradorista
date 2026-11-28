import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const ignoredDirectories = new Set([
  'node_modules',
  '.svelte-kit',
  '.wrangler',
  'dist',
  'build',
]);

async function sources(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(
    (error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    },
  );
  const files = await Promise.all(
    entries
      .filter((entry) => !ignoredDirectories.has(entry.name))
      .map((entry) => {
        const file = path.join(directory, entry.name);
        return entry.isDirectory()
          ? sources(file)
          : /\.[cm]?[jt]sx?$/.test(entry.name)
            ? [file]
            : [];
      }),
  );
  return files.flat();
}

function location(file) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const match = /(?:^|\/)modules\/([^/]+)\/(.+)$/.exec(relative);
  if (!match) return undefined;
  const [, module, modulePath] = match;
  const name = modulePath.replace(/\.[cm]?[jt]sx?$/, '');
  const layer = /(?:^|[/.-])(routes|service|repository)(?:$|[/.-])/.exec(
    name,
  )?.[1];
  return { module, layer };
}

function imports(source) {
  const found = [];
  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push(node.moduleSpecifier);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === 'require')) &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      found.push(node.arguments[0]);
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      found.push(node.argument.literal);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      node.moduleReference.expression &&
      ts.isStringLiteral(node.moduleReference.expression)
    ) {
      found.push(node.moduleReference.expression);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return found;
}

const configurations = new Map();
function compilerOptions(file) {
  const configFile = ts.findConfigFile(path.dirname(file), ts.sys.fileExists);
  if (!configFile) return {};
  if (!configurations.has(configFile)) {
    const config = ts.readConfigFile(configFile, ts.sys.readFile);
    configurations.set(
      configFile,
      ts.parseJsonConfigFileContent(
        config.config,
        ts.sys,
        path.dirname(configFile),
      ).options,
    );
  }
  return configurations.get(configFile);
}
let violations = 0;
const files = (
  await Promise.all(
    ['packages', 'apps'].map((dir) => sources(path.join(root, dir))),
  )
).flat();
for (const file of files) {
  const from = location(file);
  const source = ts.createSourceFile(
    file,
    await readFile(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  for (const specifier of imports(source)) {
    const resolved = ts.resolveModuleName(
      specifier.text,
      file,
      compilerOptions(file),
      ts.sys,
    ).resolvedModule?.resolvedFileName;
    const target =
      resolved ??
      (specifier.text.startsWith('.')
        ? path.resolve(path.dirname(file), specifier.text)
        : specifier.text.startsWith('@fo/server/')
          ? path.join(
              root,
              'packages/server/src',
              specifier.text.slice('@fo/server/'.length),
            )
          : undefined);
    const to = target ? location(target) : undefined;
    const reason =
      from?.layer === 'routes' && to?.layer === 'repository'
        ? 'routes no puede importar repository'
        : from?.layer === 'repository' &&
            ['service', 'routes'].includes(to?.layer)
          ? 'repository no puede importar service ni routes'
          : from?.layer === 'service' && to?.layer === 'routes'
            ? 'service no puede importar routes'
            : from?.module &&
                to?.module &&
                from.module !== to.module &&
                to.layer === 'repository'
              ? 'un módulo no puede importar el repository de otro'
              : undefined;
    if (reason) {
      violations += 1;
      const { line } = source.getLineAndCharacterOfPosition(
        specifier.getStart(),
      );
      console.error(
        `${path.relative(root, file)}:${line + 1}: ${reason} (${specifier.text})`,
      );
    }
  }
}
if (violations) process.exitCode = 1;
else console.log('OK: arquitectura por capas');
