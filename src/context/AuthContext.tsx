import React, { createContext, useContext, useState } from 'react';
import {
  apiFetch,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  setAuthSession,
  type AuthUser,
} from '../lib/api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (moduleKey: string, actionKey?: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());

  const login = async (username: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAuthSession(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    }
    clearAuthSession();
    setToken(null);
    setUser(null);
  };

  const hasPermission = (moduleKey: string, actionKey = 'view') => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'MANAGING_DIRECTOR') return true;
    return (
      user.permissions.includes(`${moduleKey}:${actionKey}`) ||
      user.permissions.includes(`${moduleKey}:*`) ||
      user.permissions.includes('*:*')
    );
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
