import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiJson } from '../config/api';

// What the signed-in user can open (free / premium / staff) and their
// ecosystem progress. This only decides what to SHOW: the backend checks
// access again on every restricted request.
const AccessContext = createContext(null);

const EMPTY = { tier: 'free', subscription: null, entitlements: {}, onboardedAt: null, lastExperience: null, progress: null };

export function AccessProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) { setState(EMPTY); setLoaded(true); return; }
    try {
      const data = await apiJson('/api/access/me');
      setState({
        tier: data.tier,
        subscription: data.subscription,
        entitlements: data.entitlements || {},
        onboardedAt: data.onboardedAt,
        lastExperience: data.lastExperience,
        progress: data.progress,
      });
    } catch {
      setState(EMPTY);
    } finally {
      setLoaded(true);
    }
  }, [user]);

  useEffect(() => { setLoaded(false); refresh(); }, [refresh]);

  const markOnboarded = useCallback(async () => {
    setState((s) => ({ ...s, onboardedAt: s.onboardedAt || new Date().toISOString() }));
    try { await apiJson('/api/access/onboarding', { method: 'PATCH', body: JSON.stringify({ completed: true }) }); } catch { /* best effort */ }
  }, []);

  const setLastExperience = useCallback((experience) => {
    setState((s) => ({ ...s, lastExperience: experience }));
    apiJson('/api/access/onboarding', { method: 'PATCH', body: JSON.stringify({ lastExperience: experience }) }).catch(() => {});
  }, []);

  const value = useMemo(() => ({
    ...state,
    loaded,
    refresh,
    markOnboarded,
    setLastExperience,
    // Unknown keys are treated as locked, matching the server's default.
    can: (key) => state.tier === 'staff' || state.entitlements[key] === true,
    isPremium: state.tier === 'premium' || state.tier === 'staff',
  }), [state, loaded, refresh, markOnboarded, setLastExperience]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error('useAccess must be used within an AccessProvider');
  return ctx;
}
