/** Unified read/write for saved UI locale (migrates legacy `language` key). */
import { isSupportedLocale } from './locales.js';

export const LOCALE_STORAGE_KEY = 'zuraio-locale';
const LEGACY_LANGUAGE_KEY = 'language';

export function readStoredLocale() {
  try {
    const primary = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSupportedLocale(primary)) return primary;
    const legacy = localStorage.getItem(LEGACY_LANGUAGE_KEY);
    if (isSupportedLocale(legacy)) {
      localStorage.setItem(LOCALE_STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_LANGUAGE_KEY);
      return legacy;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function writeStoredLocale(locale) {
  if (!isSupportedLocale(locale)) return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    localStorage.removeItem(LEGACY_LANGUAGE_KEY);
  } catch {
    /* ignore */
  }
}