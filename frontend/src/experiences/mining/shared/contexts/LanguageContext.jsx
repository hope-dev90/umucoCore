import { useCallback } from 'react';
import { useLanguage as useAppLanguage } from '../../../../contexts/LanguageContext';
import { translations } from '../../i18n/translations';

// Mining pages share the platform's language setting (EN / RW / FR) but keep
// their own strings, so their keys can never collide with Education's.
export function useLanguage() {
  const ctx = useAppLanguage();
  const { language } = ctx;
  const t = useCallback((key, params) => {
    const val = translations[language]?.[key] ?? translations.en?.[key] ?? ctx.t(key, params);
    if (val !== null && typeof val === 'object') return key;
    if (!params || typeof val !== 'string') return val;
    return val.replace(/\{(\w+)\}/g, (match, name) => (
      Object.prototype.hasOwnProperty.call(params, name) && params[name] != null ? String(params[name]) : match
    ));
  }, [language, ctx]);
  return { ...ctx, t };
}
