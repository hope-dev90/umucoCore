import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { translate, translations } from '../i18n';
import { useLanguage as useAppLanguage } from '../../contexts/LanguageContext';

// The landing page keeps its own copy text (src/landing/i18n), but the selected
// language comes from the app's LanguageContext, so a choice made here carries
// over to login, signup and the rest of the app.
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const app = useAppLanguage();
  const language = translations[app?.language] ? app.language : 'en';

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (code) => {
      if (translations[code]) app?.setLanguage(code);
    },
    [app],
  );

  const t = useCallback((key, params) => translate(language, key, params), [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
