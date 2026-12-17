// Chrome Web Store screenshots (1280x800): node tools/store-shots.mjs  ->  dist/shots/*.png
// Needs Playwright (npm i -D playwright && npx playwright install chromium) if it isn't installed already.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname, ext = join(root, 'extension'), out = join(root, 'dist', 'shots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (q, r) => {
  try { const p = join(ext, decodeURIComponent(new URL(q.url, 'http://x').pathname)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'text/plain' }); r.end(await readFile(p)); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/killer.html`;

await mkdir(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.route(/^(?!http:\/\/localhost)/, (r) => r.abort());   // screenshots of Killer itself, no requests out
await p.goto(url); await p.waitForTimeout(1500);
await p.screenshot({ path: join(out, '1-home.png') });
await p.click('#levelBtn'); await p.waitForTimeout(500);
await p.screenshot({ path: join(out, '2-levels.png') });
await p.keyboard.press('Escape'); await p.click('#settingsTop'); await p.waitForTimeout(500);
await p.screenshot({ path: join(out, '3-settings.png') });
await b.close(); server.close();
console.log('screenshots in', out);
