// After `vite build`: copy every listed source file into dist/source/ so the hosted
// site can show code without a server. Reads from CHECKSTYLE_DIR (default ~/checkstyle).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = process.env.CHECKSTYLE_DIR || path.join(os.homedir(), 'checkstyle');
const { files } = JSON.parse(fs.readFileSync('src/data/codebase.json', 'utf8'));
let n = 0;
for (const f of files) {
  const from = path.join(REPO, f.path);
  if (!fs.existsSync(from)) continue;
  const to = path.join('dist', 'source', f.path);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  n++;
}
console.log(`copied ${n} of ${files.length} source files into dist/source`);
