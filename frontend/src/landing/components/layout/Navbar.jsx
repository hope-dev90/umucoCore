import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import UmucoLogo from '../ui/UmucoLogo';
import { LanguageDropdown, LanguagePills } from '../ui/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';
import { SECTIONS } from '../../config/sections';
import { LINKS } from '../../config/links';
import { scrollToSection } from '../../lib/scroll';

export default function Navbar({ activeSection, hidden = false }) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu when the navbar slides away.
  useEffect(() => {
    if (hidden) setMenuOpen(false);
  }, [hidden]);

  // Close the mobile menu with Escape and when resizing up to desktop.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    const onResize = () => window.innerWidth >= 768 && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const goTo = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      aria-hidden={hidden || undefined}
      inert={hidden ? '' : undefined}
      className={`fixed inset-x-0 top-0 z-50 border-b border-brand-sand bg-brand-cream/90 px-4 py-3 shadow-sm backdrop-blur-md transition-transform duration-500 ease-out md:px-6 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <a href="#home" onClick={goTo('home')} className="flex items-center gap-2">
          <UmucoLogo size={36} />
          <span className="text-lg font-bold tracking-wide text-brand">UmucoCore</span>
        </a>

        {/* Desktop */}
        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          {SECTIONS.map(({ id, navKey }) => {
            const isActive = activeSection === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={goTo(id)}
                aria-current={isActive ? 'true' : undefined}
                className={`relative pb-2 transition-colors duration-200 ${
                  isActive ? 'font-semibold text-brand' : 'text-brand-muted hover:text-brand'
                }`}
              >
                {t(navKey)}
                {isActive && <span className="absolute bottom-0 left-0 h-[2px] w-full animate-fadeIn bg-brand" />}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <LanguageDropdown />
          <a href={LINKS.login} className="text-sm font-medium text-brand transition-colors hover:text-brand-muted">
            {t('nav.login')}
          </a>
          <a
            href={LINKS.signup}
            className="group flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-sm font-medium tracking-wide text-brand-cream shadow-sm transition-colors hover:bg-brand-deep"
          >
            <span>{t('nav.signup')}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={t(menuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
          className="p-1 text-brand hover:text-brand-deep md:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[61px] z-40 flex max-h-[calc(100vh-61px)] animate-fadeIn flex-col gap-6 overflow-y-auto border-b border-brand-sand bg-brand-cream px-6 py-6 shadow-xl md:hidden"
        >
          <nav className="flex flex-col gap-4">
            {SECTIONS.map(({ id, navKey }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={goTo(id)}
                className={`border-b border-brand-sand/30 py-2 text-base font-semibold ${
                  activeSection === id ? 'text-brand' : 'text-brand-muted'
                }`}
              >
                {t(navKey)}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-between border-b border-brand-sand/30 py-2">
            <span className="text-sm font-medium text-brand-muted">{t('language.label')}</span>
            <LanguagePills />
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <a
              href={LINKS.login}
              className="w-full rounded-xl border border-brand py-3 text-center text-sm font-semibold text-brand transition-colors hover:bg-brand/5"
            >
              {t('nav.login')}
            </a>
            <a
              href={LINKS.signup}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-deep"
            >
              <span>{t('nav.signup')}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
