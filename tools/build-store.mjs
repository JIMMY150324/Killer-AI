// Builds the Chrome Web Store upload: dist/killer-ai-<version>.zip
// Run: node tools/build-store.mjs   (the "Killer.ai store package" workflow runs it too)
// The store only accepts readable code, so every _h('base64') string is written out as plain text in the package.
// Web-app-only files (service worker, web manifest, phone icons) are left out: the extension doesn't use them.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'extension'), out = join(root, 'dist'), pkg = join(out, 'store');
const WEB_ONLY = new Set(['sw.js', 'killer.webmanifest', 'killer-180.png', 'killer-192.png', 'killer-512.png', 'killer-maskable-512.png']);
const { version } = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));

rmSync(out, { recursive: true, force: true });
mkdirSync(pkg, { recursive: true });
cpSync(src, pkg, { recursive: true, filter: (p) => !WEB_ONLY.has(p.split('/').pop()) });

let decoded = 0;
for (const f of readdirSync(pkg).filter((n) => n.endsWith('.js'))) {
  const p = join(pkg, f);
  const code = readFileSync(p, 'utf8');
  const plain = code.replace(/\b_h\('([A-Za-z0-9+/=]+)'\)/g, (_, b64) => { decoded++; return JSON.stringify(Buffer.from(b64, 'base64').toString('utf8')); });
  if (plain !== code) writeFileSync(p, plain);
}
const left = readdirSync(pkg).filter((n) => n.endsWith('.js')).filter((f) => /\b_h\(/.test(readFileSync(join(pkg, f), 'utf8').replace(/const _h = .*\n/, '')));
if (left.length) { console.error('still encoded in:', left.join(', ')); process.exit(1); }

const zip = join(out, `killer-ai-${version}.zip`);
execFileSync('zip', ['-qr', '-X', zip, '.'], { cwd: pkg });
console.log(`${zip}\n${decoded} strings written out as plain text`);
