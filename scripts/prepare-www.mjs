import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'www');

const ITEMS_TO_COPY = [
  'index.html',
  'manifest.json',
  'sw.js',
  'icons',
  'src',
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const item of ITEMS_TO_COPY) {
  const srcPath = path.join(root, item);
  const destPath = path.join(outDir, item);
  if (fs.existsSync(srcPath)) {
    fs.cpSync(srcPath, destPath, { recursive: true });
  }
}

console.log('[ClassSync] Prepared Capacitor web bundle in ./www');
