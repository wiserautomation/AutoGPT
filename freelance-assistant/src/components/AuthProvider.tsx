"use client";

import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      if (typeof window === 'undefined') return;
      try {
        const [{ getFirebaseClientServices }, { getEnv }] = await Promise.all([
          import('@/lib/firebase-client'),
          import('@/lib/env'),
        ]);
        const env = getEnv();
        if (!env.isConfigured) {
          setLoading(false);
          return;
        }
        const { auth } = getFirebaseClientServices();
        unsub = onAuthStateChanged(auth, (u) => {
          setUser(u);
          setLoading(false);
        });
      } catch (_e) {
        setLoading(false);
      }
    })();
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const value = useMemo(() => ({ user, loading }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}