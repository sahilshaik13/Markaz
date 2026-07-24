import React, { createContext, useContext, useEffect, useState } from 'react';
import { resolveApiBase } from '@/lib/apiBase';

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

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
