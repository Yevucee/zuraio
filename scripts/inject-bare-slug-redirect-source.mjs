/**
 * Inject early bare-slug locale redirect into EN-root static HTML (dev + vite copy).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { injectBareSlugLocaleRedirectEarly } from './bare-slug-locale-redirect.mjs';

const siteRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public/zuraio-comparison');

const files = fs.readdirSync(siteRoot).filter((f) => f.endsWith('.html'));
let updated = 0;
for (const file of files) {
  const full = path.join(siteRoot, file);
  const before = fs.readFileSync(full, 'utf8');
  const after = injectBareSlugLocaleRedirectEarly(before, 'en');
  if (after !== before) {
    fs.writeFileSync(full, after);
    updated += 1;
  }
}

console.log(`inject-bare-slug-redirect-source: ${files.length} EN pages, ${updated} updated`);