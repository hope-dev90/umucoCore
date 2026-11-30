import en from './locales/en';
import rw from './locales/rw';
import fr from './locales/fr';

export const translations = { en, rw, fr };

export const LANGUAGES = [
  { code: 'en', short: 'EN', labelKey: 'language.en' },
  { code: 'rw', short: 'RW', labelKey: 'language.rw' },
  { code: 'fr', short: 'FR', labelKey: 'language.fr' },
];

export const DEFAULT_LANGUAGE = 'en';

/** Looks up `key` for `language`, falling back to English, then to the key itself. */
export function translate(language, key, params) {
  const value = translations[language]?.[key] ?? translations[DEFAULT_LANGUAGE][key] ?? key;
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (match, name) => (params[name] != null ? String(params[name]) : match));
}
