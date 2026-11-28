import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import './styles/global.css';
import './styles/publicJourney.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { GamificationProvider } from './contexts/GamificationContext';
import { AccessProvider, useAccess } from './contexts/AccessContext';
import { RewardToastContainer } from './components/Gamification/RewardToastContainer';
import BadgeUnlockToast from './components/Gamification/BadgeUnlockToast';
import UmucoLogo from './components/UmucoLogo';
import ChatWidget from './components/ChatWidget';
import RiddlePopup from './components/RiddlePopup';

import Landing     from './pages/Landing';
import Login       from './pages/Login';
import GovLogin    from './pages/GovLogin';
import Signup      from './pages/Signup';
import Home        from './pages/Home';
import Explore     from './pages/Explore';
import Listen      from './pages/Listen';
import Videos      from './pages/Videos';
import Collections from './pages/Collections';
import Kwibuka     from './pages/Kwibuka';
import SurvivorTestimonyView from './pages/SurvivorTestimonyView';
import SurvivorTestimoniesPage from './pages/SurvivorTestimoniesPage';
import IntlDays    from './pages/Intldays';
import Contribute  from './pages/Contribute';
import Saved       from './pages/Saved';
import Settings    from './pages/Settings';
import Profile     from './pages/Profile';
import History     from './pages/History';
import Library     from './pages/Library';
import Admin       from './pages/admin/Admin';
import EcosystemOverview from './pages/EcosystemOverview';
import Pricing     from './pages/Pricing';
import PricingAccessAdmin from './pages/admin/PricingAccessAdmin';
import CopyCode    from './pages/CopyCode';

// Mining and Tourism are separate chunks: Education users never download them.
const MiningApp  = lazy(() => import('./experiences/mining/MiningApp'));
const TourismApp = lazy(() => import('./experiences/tourism/TourismApp'));

// Redirect logged-in users away from public-only routes - NO LOADING SCREEN
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return children; // Show landing page immediately instead of loading
  if (!user) return children;
  // Send people back to the page they originally asked for (deep links).
  const from = location.state?.from;
  const fromPath = from ? `${from.pathname}${from.search || ''}${from.hash || ''}` : null;
  return <Navigate to={user.role === 'admin' ? '/admin' : (fromPath || '/explore')} replace />;
}

// Redirect logged-out users away from protected routes
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh', 
      background: '#FDFBF7' 
    }}>
      <div style={{
        animation: 'spin 1s linear infinite',
        width: '80px',
        height: '80px'
      }}>
        <UmucoLogo />
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />;
}

function DashboardRoute() {
  const { user, loading } = useAuth();
  if (loading) return <PrivateRoute><Home /></PrivateRoute>;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'admin' ? <Navigate to="/admin" replace /> : <Home />;
}

// Old Education URLs (before the unified ecosystem) keep working.
function LegacyRedirect({ to }) {
  const location = useLocation();
  const params = useParams();
  const target = to.replace(/:(\w+)/g, (_, k) => params[k] ?? '');
  return <Navigate to={`${target}${location.search}${location.hash}`} replace />;
}

function ExperienceFallback() {
  return <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: '#8C847E' }} role="status">Loading…</div>;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PrivateRoute>{children}</PrivateRoute>;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
}

// Only render the chat widget when a user is logged in
function ChatWidgetGate() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  // Mining has its own Mining Guide chat; 3D scenes need the whole screen.
  if (pathname.startsWith('/mining') || /^\/tourism\/./.test(pathname)) return null;
  return user && user.role !== 'admin' ? <ChatWidget /> : null;
}

// Only render the riddle popup when a user is logged in
function RiddlePopupGate() {
  const { user } = useAuth();
  const access = useAccess();
  const { pathname } = useLocation();
  // Riddles (with the 3D imigongo cube) appear across the platform, except
  // inside a full-screen 3D scene where they would cover the controls.
  if (/^\/tourism\/./.test(pathname)) return null;
  // First visit: let the welcome on the overview play without a popup on top.
  if (pathname === '/explore' && (!access.loaded || !access.onboardedAt)) return null;
  return user && user.role !== 'admin' ? <RiddlePopup /> : null;
}

export default function App() {
  const googleClientId = "829742825170-qu62f7f662o16iv6hcpgcep8g80fotb9.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <AccessProvider>
        <GamificationProvider>
          <LanguageProvider>
            <Router>
              <Routes>
                {/* Public — redirect to dashboard if already logged in */}
                <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
                {/* Opened from the sign-in email: shows the code with a Copy button */}
                <Route path="/copy-code" element={<CopyCode />} />
                
                {/* Gov login - handles its own auth redirects */}
                <Route path="/gov" element={<GovLogin />} />

                {/* Ecosystem */}
                <Route path="/explore"     element={<PrivateRoute><EcosystemOverview /></PrivateRoute>} />
                <Route path="/pricing"     element={<Pricing />} />

                {/* Education (the original UmucoCore platform) */}
                <Route path="/education"   element={<DashboardRoute />} />
                <Route path="/education/explore"     element={<PrivateRoute><Explore /></PrivateRoute>} />
                <Route path="/education/listen"      element={<PrivateRoute><Listen /></PrivateRoute>} />
                <Route path="/education/videos"      element={<PrivateRoute><Videos /></PrivateRoute>} />
                <Route path="/education/collections" element={<PrivateRoute><Collections /></PrivateRoute>} />
                <Route path="/education/kwibuka"     element={<PrivateRoute><Kwibuka /></PrivateRoute>} />
                <Route path="/education/testimonies" element={<PrivateRoute><SurvivorTestimoniesPage /></PrivateRoute>} />
                <Route path="/education/testimony/:id" element={<PrivateRoute><SurvivorTestimonyView /></PrivateRoute>} />
                <Route path="/education/intl-days"   element={<PrivateRoute><IntlDays /></PrivateRoute>} />
                <Route path="/education/contribute"  element={<PrivateRoute><Contribute /></PrivateRoute>} />
                <Route path="/education/history"     element={<PrivateRoute><History /></PrivateRoute>} />
                <Route path="/education/library"     element={<PrivateRoute><Library /></PrivateRoute>} />

                {/* Mining and Tourism */}
                <Route path="/mining/*"  element={<PrivateRoute><Suspense fallback={<ExperienceFallback />}><MiningApp /></Suspense></PrivateRoute>} />
                <Route path="/tourism/*" element={<PrivateRoute><Suspense fallback={<ExperienceFallback />}><TourismApp /></Suspense></PrivateRoute>} />

                {/* Shared across experiences */}
                <Route path="/saved"       element={<PrivateRoute><Saved /></PrivateRoute>} />
                <Route path="/settings"    element={<PrivateRoute><Settings /></PrivateRoute>} />
                <Route path="/profile"     element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/admin"       element={<AdminRoute><Admin /></AdminRoute>} />
                <Route path="/admin/pricing" element={<AdminRoute><PricingAccessAdmin /></AdminRoute>} />

                {/* Legacy URLs */}
                <Route path="/dashboard"   element={<LegacyRedirect to="/explore" />} />
                {['listen', 'videos', 'collections', 'kwibuka', 'testimonies', 'intl-days', 'contribute', 'history', 'library'].map((p) => (
                  <Route key={p} path={`/${p}`} element={<LegacyRedirect to={`/education/${p}`} />} />
                ))}
                <Route path="/testimony/:id" element={<LegacyRedirect to="/education/testimony/:id" />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <RewardToastContainer />
              <BadgeUnlockToast />
              {/* Global floating chat widget — only shown to authenticated users */}
              <ChatWidgetGate />
              {/* Riddle popup (Sakwe sakwe!) with the 3D imigongo cube */}
              <RiddlePopupGate />
            </Router>
          </LanguageProvider>
        </GamificationProvider>
        </AccessProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
