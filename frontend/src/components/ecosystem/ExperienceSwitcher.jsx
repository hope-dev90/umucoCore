import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import './ExperienceSwitcher.css';

const PATHS = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  education: 'M22 10 12 5 2 10l10 5 10-5z M6 12v5c3 2 9 2 12 0v-5',
  mining: 'M6 3h12l4 6-10 12L2 9z M2 9h20 M10 3 8 9l4 12 4-12-2-6',
  tourism: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 7v5 M9.5 9.5h5',
};

export const EXPERIENCES = [
  { key: 'overview', path: '/explore', end: true },
  { key: 'education', path: '/education' },
  { key: 'mining', path: '/mining' },
  { key: 'tourism', path: '/tourism' },
];

const Glyph = ({ name }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/**
 * Moves between the ecosystem overview and the three experiences without
 * signing in again. Renders inline in a topbar on wide screens and as a
 * bottom tab bar on phones/tablets (variant="tabbar").
 */
export default function ExperienceSwitcher({ variant = 'inline' }) {
  const { t } = useLanguage();
  return (
    <nav className={`xp-switch xp-switch--${variant}`} aria-label={t('eco.switcher.label')}>
      {EXPERIENCES.map((x) => (
        <NavLink
          key={x.key}
          to={x.path}
          end={x.end}
          title={t(`eco.switcher.${x.key}`)}
          className={({ isActive }) => `xp-switch-item ${isActive ? 'is-active' : ''}`}
        >
          <Glyph name={x.key} />
          <span>{t(`eco.switcher.${x.key}`)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
