import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import type { User } from '@staynest/shared-types';
import { api, clearAuth, getStoredUser, getToken, setStoredUser, setToken, setLogoutHandler } from './api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: 'student' | 'owner') => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await clearAuth();
    setUser(null);
  }, []);

  useEffect(() => {
    setLogoutHandler(logout);
    (async () => {
      const token = await getToken();
      const stored = await getStoredUser();
      if (token && stored) {
        setUser(stored);
      }
      setIsLoading(false);
    })();
  }, [logout]);

  const login = async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    await setToken(res.data.token);
    await setStoredUser(res.data.user);
    setUser(res.data.user);
  };

  const register = async (name: string, email: string, password: string, role: 'student' | 'owner') => {
    const res = await api.auth.register({ name, email, password, role });
    await setToken(res.data.token);
    await setStoredUser(res.data.user);
    setUser(res.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

interface ThemeContextType {
  isDark: boolean;
  colors: typeof import('./constants').COLORS.light;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? require('./constants').COLORS.dark : require('./constants').COLORS.light;

  return <ThemeContext.Provider value={{ isDark, colors }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
