// Re-prints the ORIGINAL production bundle (git: dist/assets/*.js) in a readable layout.
// Output is for reference/porting only: identifiers stay minified, it is not the original source.
import { transformSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2] || 'dist/assets';
const out = process.argv[3] || 'src/restored';
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(src).filter((x) => x.endsWith('.js') && !x.startsWith('vendor-'))) {
  const code = fs.readFileSync(path.join(src, f), 'utf8');
  const name = f.replace(/-[A-Za-z0-9_]{8}\.js$/, '.js');
  const res = transformSync(code, { minify: false, format: 'esm', target: 'es2022', legalComments: 'none' });
  fs.writeFileSync(path.join(out, name), `// Decompiled from dist/assets/${f} (original build). Reference only.\n/* eslint-disable */\n${res.code}`);
  n += 1;
}
console.log(`wrote ${n} files to ${out}`);
