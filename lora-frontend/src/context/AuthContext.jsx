import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { socket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/auth/me').then((data) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) socket.connect(); else socket.disconnect();
    return () => socket.disconnect();
  }, [user]);

  const value = useMemo(() => ({
    user,
    loading,
    async login(payload) { const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(payload) }); setUser(data.user); return data.user; },
    async signup(payload) { const data = await api('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }); setUser(data.user); return data.user; },
    async logout() { await api('/auth/logout', { method: 'POST' }); setUser(null); socket.disconnect(); }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
