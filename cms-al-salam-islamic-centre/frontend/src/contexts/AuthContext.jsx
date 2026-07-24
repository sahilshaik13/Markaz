import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { resolveApiBase } from '@/lib/apiBase';
import { CMS_SESSION_EXPIRED, clearCmsSessionStorage } from '@/lib/session';

const AuthContext = createContext({ user: null, token: null, login: async () => {}, logout: () => {} });

const API = resolveApiBase();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('mas_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('mas_token'));

  useEffect(() => {
    if (user) localStorage.setItem('mas_user', JSON.stringify(user));
    else localStorage.removeItem('mas_user');
  }, [user]);

  useEffect(() => {
    if (token) localStorage.setItem('mas_token', token);
    else localStorage.removeItem('mas_token');
  }, [token]);

  const logout = useCallback(() => {
    clearCmsSessionStorage();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener(CMS_SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(CMS_SESSION_EXPIRED, onExpired);
  }, [logout]);

  // Validate stored token on boot — expired JWT → login.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        if (res.status === 401) {
          logout();
          return;
        }
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const profile = data.profile || {};
        if (profile.id || profile.email) {
          setUser((prev) => ({
            id: profile.id || prev?.id,
            name: profile.display_name || prev?.name || profile.email?.split('@')[0],
            email: profile.email || prev?.email,
            role: data.role || prev?.role || 'admin',
            initials: (profile.display_name || profile.email || prev?.name || 'A')
              .slice(0, 2)
              .toUpperCase(),
          }));
        }
      } catch {
        // Network blip — keep session; API interceptor clears on real 401.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    const res = await fetch(`${API}/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role: 'admin' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || 'Login failed');
    const profile = data.profile || {};
    const nextUser = {
      id: profile.id,
      name: profile.display_name || email.split('@')[0],
      email: profile.email || email,
      role: data.role || 'admin',
      initials: (profile.display_name || email || 'A').slice(0, 2).toUpperCase(),
    };
    setToken(data.token);
    setUser(nextUser);
    return nextUser;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
