// Killer.ai Android app build helper (run by the "Killer.ai Android app" workflow).
//   node tools/prepare.mjs www       copies Killer's web files from ../extension into www/ (the app's built-in page)
//   node tools/prepare.mjs android   after `npx cap add android`: version from manifest.json, release signing from
//                                    environment variables, so `./gradlew assembleRelease` gives a signed, installable APK
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const app = new URL('..', import.meta.url).pathname, ext = join(app, '..', 'extension');
const { version } = JSON.parse(readFileSync(join(ext, 'manifest.json'), 'utf8'));
const step = process.argv[2];

if (step === 'www') {
  const www = join(app, 'www');
  rmSync(www, { recursive: true, force: true });
  mkdirSync(www, { recursive: true });
  // the same files as the web app (no extension background page, popup, manifest.json or service worker)
  const files = readdirSync(ext).filter((f) => /^killer.*\.js$/.test(f) || ['killer.html', 'preview.html', 'preview.js', 'privacy.html'].includes(f));
  for (const f of files) cpSync(join(ext, f), join(www, f));
  for (const d of ['icons', 'lib']) cpSync(join(ext, d), join(www, d), { recursive: true });
  writeFileSync(join(www, 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=killer.html"><title>Killer.ai</title>\n');
  console.log(`www: ${files.length} files + icons, lib (Killer ${version})`);
} else if (step === 'android') {
  const gradle = join(app, 'android', 'app', 'build.gradle');
  if (!existsSync(gradle)) throw new Error('run `npx cap add android` first');
  let g = readFileSync(gradle, 'utf8');
  const [a, b, c] = version.split('.').map(Number);
  const code = a * 10000 + b * 100 + c;   // 2.58.0 -> 25800: always higher for a newer Killer
  g = g.replace(/versionCode\s+\d+/, `versionCode ${code}`).replace(/versionName\s+"[^"]*"/, `versionName "${version}"`);
  if (!g.includes('signingConfigs')) {
    g = g.replace(/android\s*\{/, `android {
    signingConfigs {
        release {
            storeFile file(System.getenv("KILLER_KEYSTORE") ?: "killer.keystore")
            storeType "pkcs12"
            storePassword System.getenv("KILLER_KEYSTORE_PASSWORD")
            keyAlias System.getenv("KILLER_KEY_ALIAS") ?: "killer"
            keyPassword System.getenv("KILLER_KEY_PASSWORD") ?: System.getenv("KILLER_KEYSTORE_PASSWORD")
        }
    }`);
    g = g.replace(/(buildTypes\s*\{\s*release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
  }
  if (!/signingConfig signingConfigs\.release/.test(g) || !g.includes(`versionCode ${code}`)) throw new Error('could not patch app/build.gradle');
  writeFileSync(gradle, g);
  console.log(`android: version ${version} (${code}), release signing on`);
} else {
  console.error('usage: node tools/prepare.mjs www|android'); process.exit(1);
}
