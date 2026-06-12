'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@staynest/shared-types';
import StayNestApi from '@staynest/api-client';
import { clearAuth, createApi, getStoredUser, getToken, setStoredUser, setToken } from './api';

interface AuthContextType {
  user: User | null;
  api: StayNestApi;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children, requiredRole }: { children: ReactNode; requiredRole: 'owner' | 'admin' }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    router.push('/login');
  }, [router]);

  const api = createApi(logout);

  useEffect(() => {
    const stored = getStoredUser();
    const token = getToken();
    if (stored && token) {
      if (stored.role === requiredRole) setUser(stored);
      else logout();
    }
    setIsLoading(false);
  }, [requiredRole, logout]);

  const login = async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    if (res.data.user.role !== requiredRole) {
      throw new Error(`Access denied. ${requiredRole} account required.`);
    }
    setToken(res.data.token);
    setStoredUser(res.data.user);
    setUser(res.data.user);
    router.push('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, api, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  if (!user) return null;
  return <>{children}</>;
}
