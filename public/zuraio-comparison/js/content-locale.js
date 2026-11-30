/** Page copy locale: URL path only (bare slug = EN). */
import { getLocaleFromPathname } from './path-locale.js';

export function contentLocale() {
  return getLocaleFromPathname() ?? 'en';
}