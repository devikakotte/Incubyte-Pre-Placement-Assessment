import React, { createContext, useCallback, useMemo, useState } from 'react';
import { getProfileRequest, loginRequest, registerRequest } from '../services/authService';
import { User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): User | null {
  const raw = localStorage.getItem('cardeal_user');
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('cardeal_token'));
  const [loading, setLoading] = useState(false);

  const persist = useCallback((nextUser: User, nextToken: string) => {
    localStorage.setItem('cardeal_token', nextToken);
    localStorage.setItem('cardeal_user', JSON.stringify(nextUser));
    setUser(nextUser); setToken(nextToken);
  }, []);

  const login = useCallback(async (email: string, password: string, selectedRole: UserRole) => {
    setLoading(true);
    try {
      const data = await loginRequest(email, password);
      if (data.user.role !== selectedRole) {
        throw new Error(`These credentials belong to a ${data.user.role === 'ADMIN' ? 'Admin' : 'Customer'} account. Select the correct role.`);
      }
      persist(data.user, data.token);
    } finally { setLoading(false); }
  }, [persist]);

  const register = useCallback(async (name: string, email: string, password: string, role: UserRole) => {
    setLoading(true);
    try {
      const data = await registerRequest(name, email, password, role);
      persist(data.user, data.token);
    } finally { setLoading(false); }
  }, [persist]);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    const profile = await getProfileRequest();
    localStorage.setItem('cardeal_user', JSON.stringify(profile));
    setUser(profile);
  }, [token]);

  const logout = useCallback(() => {
    localStorage.removeItem('cardeal_token');
    localStorage.removeItem('cardeal_user');
    setUser(null); setToken(null);
  }, []);

  const value = useMemo(() => ({
    user, token, isAuthenticated: !!token && !!user, isAdmin: user?.role === 'ADMIN',
    loading, login, register, refreshProfile, logout
  }), [user, token, loading, login, register, refreshProfile, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
