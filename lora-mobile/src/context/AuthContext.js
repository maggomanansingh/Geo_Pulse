import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { socket } from '../services/socket';
import * as SecureStore from 'expo-secure-store';

const AuthContext = createContext(null);

const STORAGE_KEY = 'geopulse_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
        }
      } catch (e) {
        console.error('Failed to load user from storage', e);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (user) {
      socket.connect();
      api.get('/auth/me').then((data) => setUser(data.user)).catch(() => logout());
    } else {
      socket.disconnect();
    }
    return () => socket.disconnect();
  }, [user]);

  const saveUser = async (userData) => {
    try {
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(userData));
    } catch (e) {
      console.error('Failed to save user', e);
    }
  };

  const clearUser = async () => {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear user', e);
    }
  };

  const value = useMemo(() => ({
    user,
    loading,
    async login(payload) {
      const data = await api.post('/auth/login', payload);
      setUser(data.user);
      await saveUser(data.user);
      return data.user;
    },
    async signup(payload) {
      const data = await api.post('/auth/signup', payload);
      setUser(data.user);
      await saveUser(data.user);
      return data.user;
    },
    async logout() {
      await api.post('/auth/logout');
      setUser(null);
      await clearUser();
      socket.disconnect();
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}