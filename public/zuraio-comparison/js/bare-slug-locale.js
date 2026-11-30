/**
 * Path-first locale: bare EN slugs redirect to `/{locale}/…` when stored preference is not EN.
 */
import { isSupportedLocale } from './locales.js';
import { readStoredLocale } from './locale-storage.js';
import {
  detectSiteBase,
  getLocaleFromPathname,
  langHrefForLocale,
} from './path-locale.js';

const BOT_UA =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|linkedinbot|whatsapp|slack|twitterbot/i;

export function isAutomatedVisitor() {
  if (typeof navigator !== 'undefined' && navigator.webdriver) return true;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  return BOT_UA.test(ua);
}

/** Current page file for redirect (supports extensionless bare slugs). */
export function bareSlugPageFile(pathname = location.pathname) {
  const segments = pathname.split('/').filter(Boolean);
  let idx = 0;
  if (segments[0] === 'zuraio') idx = 1;
  const seg = segments[idx];
  if (isSupportedLocale(seg)) return null;

  const rest = segments.slice(idx);
  if (!rest.length) return 'index.html';
  const last = rest[rest.length - 1];
  if (last === 'index.html') return 'index.html';
  if (last.endsWith('.html')) return last;
  return `${last}.html`;
}

function redirectTargetForLocale(locale, pathname = location.pathname, hash = location.hash) {
  const page = bareSlugPageFile(pathname);
  if (!page) return null;
  const siteBase = detectSiteBase();
  let href = langHrefForLocale(page, locale, siteBase);
  if (!href.startsWith('/') && !href.startsWith('http')) {
    href = `${siteBase ? `${siteBase}/` : '/'}${href.replace(/^\//, '')}`;
  }
  const params = new URLSearchParams(location.search);
  const q = params.toString();
  return `${href}${q ? `?${q}` : ''}${hash || ''}`;
}

/**
 * Redirect off bare EN slug when a non-EN locale is stored. Path locale always wins elsewhere.
 * @returns {boolean} true if navigation was triggered
 */
export function ensureBareSlugLocaleRedirect() {
  if (typeof location === 'undefined') return false;
  if (isAutomatedVisitor()) return false;

  const params = new URLSearchParams(location.search);
  if (params.get('lang') && isSupportedLocale(params.get('lang'))) return false;

  if (getLocaleFromPathname(location.pathname)) return false;

  const stored = readStoredLocale();
  if (!stored || stored === 'en') return false;

  const target = redirectTargetForLocale(stored);
  if (!target || target === `${location.pathname}${location.search}${location.hash}`) {
    return false;
  }
  location.replace(target);
  return true;
}