import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../shared/contexts/AuthContext';
import { useLanguage } from '../shared/contexts/LanguageContext';
import UmucoLogo from '../shared/components/UmucoLogo';
import SectorMenu from '../../../components/ecosystem/SectorMenu';
import ChatWidget from '../components/ChatWidget';
import { EDITOR_ROLES } from '../lib/roles';
import { UMUCO_URL } from '../lib/localize';
// Same app-shell styles as UmucoCore.rw's dashboard (copied unchanged).
import '../../../components/Layout.css';
import '../../../styles/doomshield.css';
import '../../../pages/Dashboard.css';

const Icon = ({ d, size = 16, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const Icons = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  gem: 'M6 3h12l4 6-10 12L2 9z M2 9h20 M10 3 8 9l4 12 4-12-2-6',
  layers: 'M12 2l9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 17l9 5 9-5',
  map: 'M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  mountain: 'M3 20 9.5 8l4 7 2.5-4L21 20z M8 12l1.5 1.5L11 12',
  pick: 'M14.5 4.5c3 0 5.5 1.5 6.5 3.5-2.5-1-5-1-7 .5 M14.5 4.5c0 3-1.5 5.5-3.5 6.5 1-2.5 1-5-.5-7 M12 8 3 17l1.5 1.5L13.5 9.5',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z',
  saved: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  archive: 'M21 8v13H3V8 M1 3h22v5H1z M10 12h4',
  chart: 'M3 3v18h18 M7 16V9 M12 16V5 M17 16v-7',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20',
  search: 'M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M21 21l-4.35-4.35',
  menu: 'M3 12h18 M3 6h18 M3 18h18',
  panel: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 3v18 M15 9l-3 3 3 3',
  chevron: 'M6 9l6 6 6-6',
  arrowLeft: 'M19 12H5 M12 19l-7-7 7-7',
  cube: 'M21 16V8l-9-5-9 5v8l9 5 9-5z M3.3 7.5 12 12.5l8.7-5 M12 22V12.5',
  trophy: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4a3 3 0 0 0 3 4 M17 6h3a3 3 0 0 1-3 4',
};

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'rw', label: 'Kinyarwanda' },
  { code: 'fr', label: 'Français' },
];

// The separate Mining dashboard: same shell as UmucoCore.rw's logged-in app
// (floating sidebar card + sticky topbar), with mining navigation.
export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('mining.sidebarCollapsed') === '1'; } catch { return false; }
  });
  const langRef = useRef(null);
  const accountRef = useRef(null);
  const isEditor = EDITOR_ROLES.includes(user?.role);

  useEffect(() => {
    try { localStorage.setItem('mining.sidebarCollapsed', collapsed ? '1' : '0'); } catch { /* ignore */ }
  }, [collapsed]);
  useEffect(() => {
    const close = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  useEffect(() => { setMobileNavOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  // Short and learner-first: play, discover, keep. Staff tools only for editors.
  const groups = [
    {
      label: t('q.group.play'),
      items: [
        { label: t('q.nav.home'), path: '/mining', icon: 'home', exact: true },
        { label: t('q.nav.quests'), path: '/mining/quests', icon: 'trophy' },
        { label: t('q.nav.explorer3d'), path: '/mining/explorer', icon: 'cube' },
      ],
    },
    {
      label: t('q.group.discover'),
      items: [
        { label: t('nav.minerals'), path: '/mining/minerals', icon: 'gem' },
        { label: t('nav.rocks'), path: '/mining/rocks', icon: 'layers' },
        { label: t('nav.map'), path: '/mining/map', icon: 'map' },
        { label: t('nav.learn'), path: '/mining/learn', icon: 'book' },
      ],
    },
    {
      label: t('q.group.mine'),
      items: [
        { label: t('dash.nav.saved'), path: '/mining/saved', icon: 'saved' },
      ],
    },
    ...(isEditor ? [{
      label: t('dash.section.manage'),
      items: [
        { label: t('model.pageTitle'), path: '/mining/models', icon: 'cube' },
        { label: t('dash.nav.content'), path: '/mining/content', icon: 'chart' },
        { label: t('dash.nav.audit'), path: '/mining/audit', icon: 'archive' },
      ],
    }] : []),
  ];

  const isActive = (item) => item.path && (item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path));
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
            <span>Umuco-core <span style={{ color: '#C88542', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{t('brand.tag')}</span></span>
            <span>{t('dash.brandSub')}</span>
          </div>
          <button type="button" className="sidebar-collapse" onClick={() => setCollapsed((c) => !c)} aria-label={t('dash.collapse')}>
            <Icon d={Icons.panel} size={16} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label={t('nav.dashboard')}>
          {groups.map((g) => (
            <React.Fragment key={g.label}>
              <div className="sidebar-section-label">{g.label}</div>
              {g.items.map((item) => <NavItem key={item.label} item={item} />)}
            </React.Fragment>
          ))}
          <div className="sidebar-section-label" />
          <NavItem item={{ label: t('dash.backToSite'), icon: 'arrowLeft', onClick: () => navigate('/explore') }} />
          <NavItem item={{ label: t('nav.logout'), icon: 'logout', onClick: signOut }} />
        </nav>

        {/* Same card slot UmucoCore uses for "download the app" — here it links back to UmucoCore.rw */}
        <div className="sidebar-download">
          <p>{t('dash.umucoCard')}<span>{t('dash.umucoCardSub')}</span></p>
          <UmucoLogo style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden' }} />
          <a href={UMUCO_URL} onClick={(e) => { e.preventDefault(); navigate(UMUCO_URL); }} className="sidebar-download-btn" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            {t('dash.umucoBtn')}
          </a>
        </div>
      </aside>

      <div className="layout-main">
        <header className="topbar">
          <button type="button" className="topbar-hamburger" onClick={() => setMobileNavOpen(true)} aria-expanded={mobileNavOpen} aria-label={t('dash.openMenu')}>
            <Icon d={Icons.menu} size={18} />
          </button>
          <form
            className="topbar-search"
            role="search"
            onSubmit={(e) => { e.preventDefault(); if (search.trim()) navigate(`/mining/search?q=${encodeURIComponent(search.trim())}`); }}
          >
            <span className="topbar-search-icon"><Icon d={Icons.search} size={15} /></span>
            <input type="text" placeholder={t('dash.search')} aria-label={t('dash.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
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
                  <button type="button" onClick={() => navigate('/profile')}><Icon d={Icons.profile} size={14} /> {t('dash.profile')}</button>
                  <button type="button" onClick={() => navigate('/explore')}><Icon d={Icons.globe} size={14} /> {t('dash.backToSite')}</button>
                  <button type="button" onClick={signOut}><Icon d={Icons.logout} size={14} /> {t('nav.logout')}</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="main-content"><Outlet /></main>
      </div>
      <ChatWidget />
    </div>
  );
}
