import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const declarations = new Set(readdirSync(dist, { recursive: true })
  .filter((name) => name.endsWith('.d.ts'))
  .map((name) => resolve(dist, name)))

function relativeStem(specifier, declaration) {
  const stem = specifier.endsWith('.js') ? specifier.slice(0, -3) : specifier
  const target = resolve(dirname(declaration), stem)
  if (declarations.has(target + '.d.ts')) return stem
  if (declarations.has(join(target, 'index.d.ts'))) return stem + '/index'
  throw new Error(`Unresolved declaration reference ${specifier} in ${declaration}`)
}

for (const declaration of declarations) {
  const text = readFileSync(declaration, 'utf8')
  const source = ts.createSourceFile(declaration, text, ts.ScriptTarget.Latest, true)
  const edits = []

  function record(specifier) {
    if (!specifier || !ts.isStringLiteral(specifier) || !/^\.\.?($|\/)/.test(specifier.text)) return
    edits.push({
      from: specifier.getStart(source) + 1,
      to: specifier.end - 1,
      stem: relativeStem(specifier.text, declaration),
    })
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) record(node.moduleSpecifier)
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) record(node.argument.literal)
    if (ts.isExternalModuleReference(node)) record(node.expression)
    ts.forEachChild(node, visit)
  }

  visit(source)
  edits.sort((a, b) => b.from - a.from)

  // A .vue.js specifier resolves to the emitted .vue.d.ts; .cjs selects its .d.cts counterpart.
  const rewrite = (extension) => edits.reduce(
    (result, { from, to, stem }) => result.slice(0, from) + stem + extension + result.slice(to),
    text,
  )

  writeFileSync(declaration, rewrite('.js'))
  writeFileSync(declaration.replace(/\.d\.ts$/, '.d.cts'), rewrite('.cjs'))
}
