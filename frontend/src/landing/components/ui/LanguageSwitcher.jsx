import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LANGUAGES } from '../../i18n';

/** Desktop dropdown. Closes on outside click and Escape. */
export function LanguageDropdown() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language.select')}
        className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-semibold text-brand transition-colors hover:text-brand-muted"
      >
        <Globe size={18} />
        <span className="text-xs font-bold uppercase">{current.short}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-44 animate-fadeIn rounded-xl border border-brand-sand bg-brand-cream py-1 shadow-lg"
        >
          {LANGUAGES.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                role="option"
                aria-selected={item.code === language}
                onClick={() => {
                  setLanguage(item.code);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-4 py-2 text-left text-xs font-medium text-brand-muted transition-colors hover:bg-brand-blush/30 hover:text-brand"
              >
                {t(item.labelKey)}
                {item.code === language && <Check size={14} className="text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Compact pill row for the mobile menu. */
export function LanguagePills() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="flex gap-2" role="group" aria-label={t('language.select')}>
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          aria-pressed={language === item.code}
          onClick={() => setLanguage(item.code)}
          className={`rounded-lg px-3 py-1 text-xs font-bold ${
            language === item.code ? 'bg-brand text-white' : 'border border-brand-sand text-brand-muted'
          }`}
        >
          {item.short}
        </button>
      ))}
    </div>
  );
}
