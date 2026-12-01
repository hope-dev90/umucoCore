import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import './SectorMenu.css';

const PATHS = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  education: 'M22 10 12 5 2 10l10 5 10-5z M6 12v5c3 2 9 2 12 0v-5',
  mining: 'M6 3h12l4 6-10 12L2 9z M2 9h20 M10 3 8 9l4 12 4-12-2-6',
  tourism: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 7v5 M9.5 9.5h5',
  chevron: 'm6 9 6 6 6-6',
  check: 'M20 6 9 17l-5-5',
};

// The three sectors, in the order the dashboard shows them.
export const SECTORS = [
  { key: 'tourism', path: '/tourism' },
  { key: 'mining', path: '/mining' },
  { key: 'education', path: '/education' },
];

export const sectorFromPath = (pathname) =>
  SECTORS.find((s) => pathname === s.path || pathname.startsWith(`${s.path}/`)) || null;

const Glyph = ({ name, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/**
 * "Explore Sectors" dropdown in the top bar of every signed-in shell.
 * Keyboard: Enter/Space/ArrowDown opens and focuses the first item,
 * ArrowUp/ArrowDown/Home/End move, Escape closes and returns focus, Tab closes.
 */
export default function SectorMenu() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRefs = useRef([]);
  const current = sectorFromPath(pathname);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      if (wrapRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const focusItem = (i) => {
    const items = itemRefs.current.filter(Boolean);
    if (!items.length) return;
    items[(i + items.length) % items.length].focus();
  };

  const openAndFocus = (i) => {
    setOpen(true);
    // Wait for the menu to render before moving focus into it.
    setTimeout(() => focusItem(i), 0);
  };

  const onButtonKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const idx = current ? SECTORS.indexOf(current) : 0;
      openAndFocus(idx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openAndFocus(SECTORS.length - 1);
    }
  };

  const onMenuKey = (e) => {
    const items = itemRefs.current.filter(Boolean);
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(idx + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(idx - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusItem(0); }
    else if (e.key === 'End') { e.preventDefault(); focusItem(items.length - 1); }
    else if (e.key === 'Tab') { setOpen(false); }
  };

  return (
    <div className="sector-menu" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`sector-menu-btn ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="sector-menu-list"
        aria-label={current ? `${t('eco.sectors.menu')}: ${t(`eco.switcher.${current.key}`)}` : t('eco.sectors.menu')}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKey}
      >
        <Glyph name={current ? current.key : 'grid'} size={17} />
        <span className="sector-menu-label">{t('eco.sectors.menu')}</span>
        <span className="sector-menu-short" aria-hidden="true">{current ? t(`eco.switcher.${current.key}`) : t('eco.sectors.short')}</span>
        {current && <span className="sector-menu-current">{t(`eco.switcher.${current.key}`)}</span>}
        <span className="sector-menu-chevron"><Glyph name="chevron" size={15} /></span>
      </button>

      {open && (
        <ul id="sector-menu-list" className="sector-menu-list" role="menu" aria-label={t('eco.sectors.menu')} onKeyDown={onMenuKey}>
          {SECTORS.map((s, i) => {
            const active = current?.key === s.key;
            return (
              <li key={s.key} role="none">
                <Link
                  ref={(el) => { itemRefs.current[i] = el; }}
                  to={s.path}
                  role="menuitem"
                  aria-current={active ? 'page' : undefined}
                  className={`sector-menu-item sector-menu-item--${s.key} ${active ? 'is-active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <span className="sector-menu-icon"><Glyph name={s.key} /></span>
                  <span className="sector-menu-text">
                    <strong>{t(`eco.switcher.${s.key}`)}</strong>
                    <small>{t(`eco.sectors.${s.key}.short`)}</small>
                  </span>
                  {active && <span className="sector-menu-check" aria-hidden="true"><Glyph name="check" size={16} /></span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
