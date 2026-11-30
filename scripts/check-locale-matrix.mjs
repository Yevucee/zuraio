/**
 * Playwright locale matrix on built dist (storage keys × bare/prefixed paths).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startStaticDistServer } from './static-dist-server.mjs';
import { copyHowItHelps } from '../public/zuraio-comparison/js/copy-how-it-helps.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, '..', 'dist');
const PORT = Number(process.env.LOCALE_MATRIX_PORT || 4199);
const STORE_OUT =
  process.env.LOCALE_MATRIX_OUT ||
  '/cursor/stores/bc-260594b7-bb41-4920-b819-8d2a15b0a34c/internal/locale-matrix-results.md';

const HOW_H1 = {
  en: copyHowItHelps.en.hero.heading,
  de: copyHowItHelps.de.hero.heading,
  fr: copyHowItHelps.fr.hero.heading,
  it: copyHowItHelps.it.hero.heading,
};

async function seedStorage(context, { zuraioLocale, language }) {
  await context.addInitScript(
    ({ zl, lang }) => {
      try {
        Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true });
        localStorage.clear();
        if (zl != null) localStorage.setItem('zuraio-locale', zl);
        if (lang != null) localStorage.setItem('language', lang);
      } catch {
        /* ignore */
      }
    },
    { zl: zuraioLocale ?? null, lang: language ?? null },
  );
}

function pathLocale(pathname) {
  const seg = pathname.split('/').filter(Boolean)[0];
  return seg === 'de' || seg === 'fr' || seg === 'it' ? seg : 'en';
}

async function readHowItHelpsState(page) {
  return page.evaluate(() => ({
    lang: document.documentElement.lang || '',
    path: location.pathname,
    h1: (document.querySelector('#how-it-helps-main h1, main h1')?.textContent || '').trim(),
    demo: (document.querySelector('.alt-home-cta')?.textContent || '').trim(),
  }));
}

function runCase(rows, preset, pagePath, notes, status) {
  rows.push({ storage: preset, page: pagePath, status, notes });
}

const storagePresets = [
  { name: 'unset', zuraioLocale: null, language: null },
  { name: 'zuraio=en', zuraioLocale: 'en', language: null },
  { name: 'zuraio=de', zuraioLocale: 'de', language: null },
  { name: 'zuraio=fr', zuraioLocale: 'fr', language: null },
  { name: 'zuraio=it', zuraioLocale: 'it', language: null },
  { name: 'language=de', zuraioLocale: null, language: 'de' },
  { name: 'zuraio=en language=de', zuraioLocale: 'en', language: 'de' },
  { name: 'zuraio=de language=en', zuraioLocale: 'de', language: 'en' },
];

const pagePaths = [
  { label: '/', path: '/' },
  { label: '/how-it-helps.html', path: '/how-it-helps.html' },
  { label: '/de/how-it-helps.html', path: '/de/how-it-helps.html' },
  { label: '/fr/how-it-helps.html', path: '/fr/how-it-helps.html' },
  { label: '/it/how-it-helps.html', path: '/it/how-it-helps.html' },
  { label: '/security.html', path: '/security.html' },
  { label: '/de/security.html', path: '/de/security.html' },
  { label: '/faq.html', path: '/faq.html' },
  { label: '/de/faq.html', path: '/de/faq.html' },
];

if (!fs.existsSync(DIST)) {
  console.error('check-locale-matrix: dist/ missing (run build first)');
  process.exit(1);
}

const server = await startStaticDistServer(DIST, PORT);
const browser = await chromium.launch({ headless: true });
const rows = [];
let failures = 0;

for (const preset of storagePresets) {
  const context = await browser.newContext();
  await seedStorage(context, preset);

  const stored =
    preset.zuraioLocale && ['de', 'fr', 'it'].includes(preset.zuraioLocale)
      ? preset.zuraioLocale
      : !preset.zuraioLocale && preset.language === 'de'
        ? 'de'
        : preset.zuraioLocale === 'en'
          ? 'en'
          : null;

  for (const pg of pagePaths) {
    const page = await context.newPage();
    let status = 'pass';
    let notes = '';

    try {
      await page.goto(`http://127.0.0.1:${PORT}${pg.path}`, {
        waitUntil: 'domcontentloaded',
        timeout: 25000,
      });
      if (pg.path.includes('how-it-helps')) {
        await page.waitForSelector('#how-it-helps-main h1', { timeout: 15000 });
      } else if (pg.path.includes('security')) {
        await page.waitForSelector('#security-main h1', { timeout: 15000 });
      } else if (pg.path.includes('faq')) {
        await page.waitForSelector('#faq-main h1', { timeout: 15000 });
      } else if (pg.path === '/') {
        await page.waitForSelector('.alt-home-hero__line--primary', { timeout: 15000 });
      }

      const state =
        pg.path.includes('how-it-helps')
          ? await readHowItHelpsState(page)
          : await page.evaluate(() => ({
              lang: document.documentElement.lang || '',
              path: location.pathname,
            }));

      const loc = pathLocale(state.path);
      if (state.lang.split('-')[0] !== loc) {
        status = 'fail';
        notes = `html lang=${state.lang} vs path locale ${loc}`;
        failures += 1;
      } else if (pg.path.includes('how-it-helps')) {
        const expect = HOW_H1[loc];
        if (!state.h1.includes(expect.slice(0, 20))) {
          status = 'fail';
          notes = `H1/lang mismatch (got "${state.h1.slice(0, 50)}…")`;
          failures += 1;
        }
      }

      const isBare = !['de', 'fr', 'it'].includes(state.path.split('/').filter(Boolean)[0]);
      if (
        stored &&
        stored !== 'en' &&
        isBare &&
        pg.path !== '/' &&
        !state.path.includes(`/${stored}/`)
      ) {
        status = 'fail';
        notes = `expected /${stored}/… redirect, at ${state.path}`;
        failures += 1;
      }
      if (stored && stored !== 'en' && pg.path === '/' && isBare) {
        if (!state.path.includes(`/${stored}/`)) {
          status = 'fail';
          notes = `expected /${stored}/ from home, at ${state.path}`;
          failures += 1;
        }
      }
      if (stored === 'en' && isBare && pg.path.includes('how-it-helps') && pathLocale(pg.path) === 'en') {
        notes = notes || 'bare EN path OK';
      }
    } catch (err) {
      status = 'fail';
      notes = String(err.message || err).slice(0, 120);
      failures += 1;
    }
    runCase(rows, preset.name, pg.label, notes, status);
    await page.close();
  }
  await context.close();
}

await browser.close();
await server.close();

const md = [
  '---',
  'cursor:',
  '  subagentId: "bc-350851dd-9b7c-527a-bc72-4ee6517fcc5e"',
  '---',
  '',
  '# Locale matrix (dist)',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '| Storage preset | Page | Result | Notes |',
  '|---|---|---|---|',
  ...rows.map((r) => `| ${r.storage} | ${r.page} | ${r.status} | ${(r.notes || '').replace(/\|/g, '\\|')} |`),
  '',
  failures ? `**${failures} failure(s)**` : '**All checks passed**',
  '',
].join('\n');

fs.mkdirSync(path.dirname(STORE_OUT), { recursive: true });
fs.writeFileSync(STORE_OUT, md);
console.log(`check-locale-matrix: wrote ${STORE_OUT} (${rows.length} rows, ${failures} failures)`);

if (failures) process.exit(1);