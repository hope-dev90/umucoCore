import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import UmucoLogo from '../../components/UmucoLogo';
import SectorMenu from '../../components/ecosystem/SectorMenu';
import { SCENES } from './scenes';
// Same app shell as the Education and Mining dashboards.
import '../../components/Layout.css';
import '../../styles/doomshield.css';
import '../../pages/Dashboard.css';

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const Icons = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  saved: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  cube: 'M21 16V8l-9-5-9 5v8l9 5 9-5z M3.3 7.5 12 12.5l8.7-5 M12 22V12.5',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  landmark: 'M3 21h18 M5 21V10 M19 21V10 M9 21V10 M15 21V10 M2 10l10-7 10 7z',
  leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z M2 21c0-3 1.9-5.4 5.1-6',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  search: 'M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M21 21l-4.35-4.35',
  menu: 'M3 12h18 M3 6h18 M3 18h18',
  panel: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 3v18 M15 9l-3 3 3 3',
  chevron: 'M6 9l6 6 6-6',
};

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'rw', label: 'Kinyarwanda' },
  { code: 'fr', label: 'Français' },
];

/**
 * Tourism dashboard shell: the same floating sidebar and sticky top bar as
 * Education and Mining. The 3D scenes themselves stay full screen.
 */
export default function TourismLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('tourism.sidebarCollapsed') === '1'; } catch { return false; }
  });
  const langRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem('tourism.sidebarCollapsed', collapsed ? '1' : '0'); } catch { /* ignore */ }
  }, [collapsed]);
  useEffect(() => {
    const close = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  useEffect(() => { setMobileNavOpen(false); }, [location.pathname, location.search]);

  const groups = [
    {
      label: t('tour.nav.dashboard'),
      items: [
        { label: t('tour.nav.home'), path: '/tourism', icon: 'home', exact: true },
        { label: t('tour.nav.saved'), path: '/saved', icon: 'saved' },
      ],
    },
    {
      label: t('tour.nav.3d'),
      items: SCENES.map((s) => ({ label: t(`tour.scene.${s.slug}.title`), path: `/tourism/${s.slug}`, icon: 'cube' })),
    },
    {
      label: t('tour.nav.destinations'),
      items: [
        { label: t('tour.nav.allDestinations'), path: '/tourism/destinations', icon: 'pin', exact: true, search: '' },
        { label: t('tour.dash.historical'), path: '/tourism/destinations?category=historical', icon: 'landmark' },
        { label: t('tour.dash.heritage'), path: '/tourism/destinations?category=heritage', icon: 'grid' },
        { label: t('tour.dash.nature'), path: '/tourism/destinations?category=nature', icon: 'leaf' },
      ],
    },
  ];

  const here = `${location.pathname}${location.search}`;
  const isActive = (item) => {
    if (!item.path) return false;
    if (item.path.includes('?')) return here === item.path;
    if (item.exact) return location.pathname === item.path && (item.search === undefined || !location.search);
    return location.pathname.startsWith(item.path);
  };
  const signOut = () => { logout(); navigate('/'); };
  const displayName = user?.name || 'Explorer';
  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const NavItem = ({ item }) => (
    <button
      type="button"
      className={`sidebar-link ${isActive(item) ? 'active' : ''}`}
      onClick={item.onClick || (() => navigate(item.path))}
      title={collapsed ? item.label : undefined}
      aria-current={isActive(item) ? 'page' : undefined}
    >
      <span className="sidebar-link-icon"><Icon d={Icons[item.icon]} size={17} /></span>
      <span className="sidebar-link-label">{item.label}</span>
    </button>
  );

  return (
    <div className={`layout ${collapsed ? 'layout--collapsed' : ''}`}>
      {mobileNavOpen && <div className="mobile-nav-backdrop" onClick={() => setMobileNavOpen(false)} aria-hidden="true" />}

      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo">
          <UmucoLogo style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0 }} />
          <div className="sidebar-logo-text">
            <span>Umuco-core <span style={{ color: '#2F6B63', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{t('eco.switcher.tourism')}</span></span>
            <span>{t('tour.nav.brandSub')}</span>
          </div>
          <button type="button" className="sidebar-collapse" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? t('ui.expandSidebar') : t('ui.collapseSidebar')}>
            <Icon d={Icons.panel} size={16} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label={t('tour.nav.dashboard')}>
          {groups.map((g) => (
            <React.Fragment key={g.label}>
              <div className="sidebar-section-label">{g.label}</div>
              {g.items.map((item) => <NavItem key={item.path} item={item} />)}
            </React.Fragment>
          ))}
          <div className="sidebar-section-label" />
          <NavItem item={{ label: t('eco.allSectors'), icon: 'grid', path: '/explore', onClick: () => navigate('/explore') }} />
          <NavItem item={{ label: t('eco.signOut'), icon: 'logout', onClick: signOut }} />
        </nav>
      </aside>

      <div className="layout-main">
        <header className="topbar">
          <button type="button" className="topbar-hamburger" onClick={() => setMobileNavOpen(true)} aria-expanded={mobileNavOpen} aria-label={t('ui.openNavigation')}>
            <Icon d={Icons.menu} size={18} />
          </button>
          <form
            className="topbar-search"
            role="search"
            onSubmit={(e) => { e.preventDefault(); navigate(`/tourism/destinations${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`); }}
          >
            <span className="topbar-search-icon"><Icon d={Icons.search} size={15} /></span>
            <input type="text" placeholder={t('tour.nav.search')} aria-label={t('tour.nav.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
          </form>
          <SectorMenu />

          <div className="topbar-right">
            <div className="topbar-lang" ref={langRef}>
              <button type="button" className="topbar-lang-btn" onClick={() => setLangOpen((o) => !o)} aria-expanded={langOpen}>
                {currentLang.label} <Icon d={Icons.chevron} size={13} />
              </button>
              {langOpen && (
                <div className="topbar-menu topbar-lang-menu">
                  {LANGUAGES.map((l) => (
                    <button type="button" key={l.code} className={l.code === language ? 'active' : ''} onClick={() => { setLanguage(l.code); setLangOpen(false); }}>
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="topbar-account" ref={accountRef}>
              <button type="button" className="topbar-user" onClick={() => setAccountOpen((o) => !o)} aria-expanded={accountOpen}>
                <span className="topbar-avatar">
                  {user?.profileImage ? <img src={user.profileImage} alt="" /> : displayName.charAt(0).toUpperCase()}
                </span>
                <span className="topbar-user-info">
                  <span>{displayName}</span>
                  {user?.email && <span>{user.email}</span>}
                </span>
              </button>
              {accountOpen && (
                <div className="topbar-menu topbar-account-menu">
                  <button type="button" onClick={() => navigate('/profile')}><Icon d={Icons.profile} size={14} /> {t('sidebar.profile')}</button>
                  <button type="button" onClick={() => navigate('/explore')}><Icon d={Icons.grid} size={14} /> {t('eco.allSectors')}</button>
                  <button type="button" onClick={signOut}><Icon d={Icons.logout} size={14} /> {t('eco.signOut')}</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  );
}
