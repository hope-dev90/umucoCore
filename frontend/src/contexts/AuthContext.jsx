import React, { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { apiUrl, assetUrl } from '../config/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Clear stale data from older versions on load, but keep the session token
  // and device preferences (keys prefixed "umuco." or "mining."), such as the
  // collapsed sidebar, 3D quality and "intro already seen" flags.
  useEffect(() => {
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key === 'token' || key.startsWith('umuco.') || key.startsWith('mining.')) return;
        localStorage.removeItem(key);
      });
    } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    // Don't wait forever on a slow (cold-starting) API. If we give up, the
    // user is sent to /login and brought back to their page once the
    // profile arrives (see PublicRoute in App.jsx).
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 6000);

    const token = localStorage.getItem('token');
    if (!token) {
      clearTimeout(timeoutId); // Clear timeout if no token, we don't need to wait
      setLoading(false);
      return;
    }
    // Always fetch fresh user from server
    fetch(apiUrl('/auth/profile'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => {
        if (r.status === 401) return Promise.reject('unauthorized');
        return r.ok ? r.json() : Promise.reject('server_error');
      })
      .then(data => {
        if (data.user) {
          // Prepend backend URL to avatar path if it's a relative path
          const avatarUrl = assetUrl(data.user.avatar);
          const merged = { 
            ...data.user, 
            profileImage: avatarUrl || null 
          };
          setUser(merged);
        } else {
          localStorage.removeItem('token');
        }
      })
      .catch((reason) => {
        if (reason === 'unauthorized') {
          localStorage.removeItem('token');
        }
      })
      .finally(() => {
        clearTimeout(timeoutId);
        setLoading(false);
      });
  }, []);

  const updateUser = useCallback((newUser) => {
    setUser(prevUser => {
      const updatedUser = { ...prevUser, ...newUser };
      return updatedUser;
    });
  }, []);

  const getToken = useCallback(() => {
    return localStorage.getItem('token');
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await fetch(apiUrl('/auth/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: String(email || '').trim(), password }),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Keep the server's code (e.g. EMAIL_NOT_VERIFIED) so the page can show the right next step.
      const err = new Error(data.message || 'Login failed');
      err.code = data.code;
      err.email = data.email;
      err.status = response.status;
      throw err;
    }

    // Prepend backend URL to avatar path if it's a relative path
    const avatarUrl = assetUrl(data.user.avatar);
    const mergedUser = {
      ...data.user,
      profileImage: avatarUrl || null
    };

    localStorage.setItem('token', data.token);
    setUser(mergedUser);
    return { success: true, user: mergedUser };
  }, []);

  const register = useCallback(async (name, email, password, explorerType) => {
    const response = await fetch(apiUrl('/auth/register'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password, explorerType }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    return data;
  }, []);

  const googleLogin = useCallback(async (idToken) => {
    const response = await fetch(apiUrl('/auth/google'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Google login failed');
    }

    // Prepend backend URL to avatar path if it's a relative path
    const avatarUrl = assetUrl(data.user.avatar);
    const mergedUser = {
      ...data.user,
      profileImage: avatarUrl || null
    };

    localStorage.setItem('token', data.token);
    setUser(mergedUser);
    return { success: true, user: mergedUser };
  }, []);

  // Sign in with a token the server already issued (e.g. after confirming an email code).
  const completeLogin = useCallback((token, nextUser) => {
    localStorage.setItem('token', token);
    const merged = { ...nextUser, profileImage: assetUrl(nextUser?.avatar) || null };
    setUser(merged);
    return merged;
  }, []);

  const logout = useCallback(() => {
    try {
      Object.keys(localStorage).forEach((key) => {
        // Device preferences stay; anything tied to the account goes.
        if (key.startsWith('umuco.pref.') || key === 'umuco.sidebarCollapsed' || key === 'mining.sidebarCollapsed') return;
        localStorage.removeItem(key);
      });
    } catch { /* storage unavailable */ }
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    register,
    googleLogin,
    completeLogin,
    logout,
    updateUser,
    getToken,
  }), [user, loading, login, register, googleLogin, completeLogin, logout, updateUser, getToken]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within a AuthProvider');
  }
  return context;
}
