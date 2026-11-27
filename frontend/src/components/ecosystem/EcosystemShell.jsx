import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import UmucoLogo from '../UmucoLogo';
import ExperienceSwitcher from './ExperienceSwitcher';
import './EcosystemShell.css';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'rw', label: 'Kinyarwanda' },
  { code: 'fr', label: 'Français' },
];

/**
 * Top-level shell for pages that sit above the three experiences
 * (overview, pricing) and for Tourism. Education and Mining keep their own
 * sidebar shells, which carry the same switcher.
 */
export default function EcosystemShell({ children, tone = 'light', className = '', immersive = false }) {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(null); // 'lang' | 'account' | null
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(null); };
    const esc = (e) => { if (e.key === 'Escape') setMenu(null); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);

  const go = (path) => { setMenu(null); navigate(path); };
  const name = user?.name || '';
  const current = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  return (
    <div className={`eco-shell eco-shell--${tone} ${className}`}>
      <a href="#eco-main" className="eco-skip">Skip to content</a>
      <header className="eco-bar">
        <Link to="/explore" className="eco-brand" aria-label="UmucoCore — ecosystem overview">
          <UmucoLogo style={{ width: 32, height: 32, borderRadius: '50%' }} />
          <span>Umuco<span>core</span></span>
        </Link>

        <ExperienceSwitcher />

        <div className="eco-bar-right" ref={ref}>
          <div className="eco-menu-wrap">
            <button type="button" className="eco-chip" aria-haspopup="menu" aria-expanded={menu === 'lang'}
              onClick={() => setMenu(menu === 'lang' ? null : 'lang')}>
              {current.code.toUpperCase()}
            </button>
            {menu === 'lang' && (
              <div className="eco-menu" role="menu">
                {LANGUAGES.map((l) => (
                  <button key={l.code} type="button" role="menuitemradio" aria-checked={l.code === language}
                    className={l.code === language ? 'is-active' : ''}
                    onClick={() => { setLanguage(l.code); setMenu(null); }}>{l.label}</button>
                ))}
              </div>
            )}
          </div>

          {user && (
            <div className="eco-menu-wrap">
              <button type="button" className="eco-avatar" aria-haspopup="menu" aria-expanded={menu === 'account'}
                aria-label={t('eco.account')} onClick={() => setMenu(menu === 'account' ? null : 'account')}>
                {user.profileImage ? <img src={user.profileImage} alt="" /> : (name.charAt(0) || '?').toUpperCase()}
              </button>
              {menu === 'account' && (
                <div className="eco-menu eco-menu--account" role="menu">
                  <div className="eco-menu-head">
                    <strong>{name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button type="button" role="menuitem" onClick={() => go('/profile')}>{t('sidebar.profile')}</button>
                  <button type="button" role="menuitem" onClick={() => go('/saved')}>{t('eco.saved')}</button>
                  <button type="button" role="menuitem" onClick={() => go('/pricing')}>{t('eco.pricing')}</button>
                  <button type="button" role="menuitem" onClick={() => go('/settings')}>{t('sidebar.settings')}</button>
                  {user.role === 'admin' && <button type="button" role="menuitem" onClick={() => go('/admin')}>{t('sidebar.admin')}</button>}
                  <button type="button" role="menuitem" className="eco-menu-danger" onClick={() => { logout(); navigate('/'); }}>{t('eco.signOut')}</button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main id="eco-main" className={`eco-main ${immersive ? 'eco-main--immersive' : 'has-xp-tabbar'}`}>{children}</main>
      {/* Full-screen 3D pages keep the top switcher but give the tab bar's space to the scene. */}
      {!immersive && <ExperienceSwitcher variant="tabbar" />}
    </div>
  );
}
