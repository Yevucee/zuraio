/**
 * Build-time cache key for public JS/CSS URLs (SSOT: scripts/site-asset-cache.txt).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CACHE_FILE = path.join(ROOT, 'site-asset-cache.txt');
const SITE = path.join(ROOT, '..', 'public/zuraio-comparison');

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, exts, out);
    else if (exts.has(path.extname(name).toLowerCase())) out.push(full);
  }
  return out;
}

function computeCacheKey() {
  const assetFiles = [
    ...walk(path.join(SITE, 'js'), new Set(['.js'])),
    ...walk(path.join(SITE, 'css'), new Set(['.css'])),
  ].sort();
  const hash = crypto.createHash('sha256');
  for (const file of assetFiles) {
    hash.update(file.slice(SITE.length));
    hash.update(fs.readFileSync(file));
  }
  const digest = hash.digest('hex');
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `${ymd}${digest[0]}`;
}

const version = process.env.SITE_ASSET_CACHE?.trim() || computeCacheKey();
if (!/^\d{8}[a-z0-9]$/.test(version)) {
  console.error('apply-asset-cache: invalid cache key', version);
  process.exit(1);
}

fs.writeFileSync(CACHE_FILE, `${version}\n`);

const V_RE = /\?v=[0-9a-z]+/gi;
const EXT_RE = /\.(html|js|css|json|xml)$/i;

function stamp(text) {
  const withVersion = text.replace(V_RE, `?v=${version}`);
  return withVersion.replace(
    /((?:href|src)=["'])((?:\/?)(?:\.\.\/)?(?:js|css)\/[^"'?#]+)(["'])/gi,
    (match, pre, url, quote) => {
      if (url.includes('?v=')) return match;
      return `${pre}${url}?v=${version}${quote}`;
    },
  );
}

function processTree(relDir) {
  const abs = path.join(SITE, relDir);
  if (!fs.existsSync(abs)) return;
  for (const name of fs.readdirSync(abs)) {
    const full = path.join(abs, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      processTree(path.join(relDir, name));
      continue;
    }
    if (!EXT_RE.test(name)) continue;
    const before = fs.readFileSync(full, 'utf8');
    const after = stamp(before);
    if (after !== before) fs.writeFileSync(full, after);
  }
}

processTree('');

console.log(`apply-asset-cache: v=${version} (${CACHE_FILE})`);