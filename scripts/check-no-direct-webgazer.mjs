import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', 'dist', '.git', '.firebase', 'coverage']);
const ALLOWED_PREFIX = join('packages', 'shared-gaze') + sep;
const EXT = /\.(ts|tsx|js|jsx|mjs|html)$/;
const bad = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!EXT.test(name)) continue;
    const rel = relative(ROOT, p);
    if (rel.startsWith(ALLOWED_PREFIX) || rel.startsWith('scripts' + sep)) continue;
    if (/webgazer/i.test(readFileSync(p, 'utf8'))) bad.push(rel);
  }
}
walk(ROOT);
if (bad.length) {
  console.error('WebGazer referenced outside packages/shared-gaze:\n' + bad.join('\n'));
  process.exit(1);
}
console.log('OK: no WebGazer references outside packages/shared-gaze');
