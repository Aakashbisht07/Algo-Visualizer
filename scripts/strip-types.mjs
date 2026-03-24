import { promises as fs } from 'fs';
import path from 'path';
import ts from 'typescript';

const root = path.resolve('src');
const exts = new Set(['.jsx', '.js']);

async function stripFile(filePath) {
  const code = await fs.readFile(filePath, 'utf8');
  const fakeFileName = filePath.endsWith('.jsx')
    ? filePath.replace(/\.jsx$/, '.tsx')
    : filePath.replace(/\.js$/, '.ts');
  const result = ts.transpileModule(code, {
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Preserve,
      preserveValueImports: true,
    },
    fileName: fakeFileName,
  });
  await fs.writeFile(filePath, result.outputText.trimEnd() + '\n', 'utf8');
}

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(fullPath);
    } else if (exts.has(path.extname(entry.name))) {
      await stripFile(fullPath);
    }
  }
}

walk(root).catch(err => {
  console.error(err);
  process.exit(1);
});
