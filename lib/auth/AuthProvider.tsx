'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AuthUser {
  id?: string;
  email: string;
  fullName?: string;
  role?: string;
  avatarUrl?: string;
  provider?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshAuth: async () => {},
  setUser: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: AuthUser | null;
      };
      setUser(data.authenticated && data.user ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    window.addEventListener('pronax_auth_change', refreshAuth);
    return () => {
      window.removeEventListener('pronax_auth_change', refreshAuth);
    };
  }, [refreshAuth]);

  return (
    <AuthContext.Provider value={{ user, loading, refreshAuth, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
