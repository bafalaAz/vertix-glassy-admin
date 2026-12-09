#!/usr/bin/env node
// Copies the clean web bundle into ./www for Capacitor Android & iOS native builds

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'www');

const INCLUDE = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'styles',
  'src',
  'assets',
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const entry of INCLUDE) {
  const src = path.join(root, entry);
  const dst = path.join(outDir, entry);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dst, { recursive: true });
  }
}

console.log('Prepared Capacitor mobile web bundle in:', outDir);
