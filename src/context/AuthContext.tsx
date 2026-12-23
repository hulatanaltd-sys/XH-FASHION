import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInAdmin: (email: string, password: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const CONFIGURED_ADMIN_EMAIL = String(import.meta.env.VITE_ADMIN_EMAIL || '')
  .trim()
  .toLowerCase();

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const verifyAdminRole = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setIsAdmin(false);
      setAdminCheckLoading(false);
      return;
    }

    setAdminCheckLoading(true);
    try {
      // 1. Optional custom claim check
      const tokenResult = await firebaseUser.getIdTokenResult();
      if (tokenResult.claims?.admin === true) {
        setIsAdmin(true);
        return;
      }

      // 2. Optional env-configured admin email check (no hardcoded email in source)
      if (
        CONFIGURED_ADMIN_EMAIL &&
        firebaseUser.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL
      ) {
        setIsAdmin(true);
        return;
      }

      // 3. Firestore "admins/{uid}" document check
      const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (adminDoc.exists() && adminDoc.data()?.active !== false) {
        setIsAdmin(true);
        return;
      }

      setIsAdmin(false);
    } catch {
      // Fallback strictly to custom claim / configured env email if Firestore rules reject read
      if (
        CONFIGURED_ADMIN_EMAIL &&
        firebaseUser.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL
      ) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await verifyAdminRole(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [verifyAdminRole]);

  const signInAdmin = useCallback(async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await verifyAdminRole(credential.user);
  }, [verifyAdminRole]);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      adminCheckLoading,
      signInAdmin,
      signOutAdmin,
    }),
    [user, authReady, isAdmin, adminCheckLoading, signInAdmin, signOutAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
