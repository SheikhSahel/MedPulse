'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth as getAuth, FIRESTORE_ENABLED, getDb } from '@/lib/firebase';
import { audit } from '@/lib/audit-log';
import type { UserRole } from '@/types';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  fullName: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const unsubscribe = onAuthStateChanged(getAuth()!, async (firebaseUser) => {
      if (!mountedRef.current) return;

      if (firebaseUser) {
        // Set user from auth data — no Firestore needed
        const authUser: AuthUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          role: 'admin',
          fullName: firebaseUser.displayName || firebaseUser.email || 'User',
        };

        if (mountedRef.current) {
          setUser(authUser);
          setLoading(false);
        }

        // Optionally enhance from Firestore (non-blocking, with timeout)
        if (FIRESTORE_ENABLED) {
          try {
            const db = getDb();
            if (db) {
              const { getDoc, doc } = await import('firebase/firestore');
              const timeoutPromise = new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('timeout')), 3000)
              );
              const userDoc = await Promise.race([
                getDoc(doc(db, 'users', firebaseUser.uid)),
                timeoutPromise,
              ]);
              if (!mountedRef.current) return;
              if (userDoc.exists()) {
                const data = userDoc.data();
                setUser({
                  ...authUser,
                  role: data.role || 'admin',
                  fullName: data.fullName || authUser.fullName,
                });
              }
            }
          } catch {
            // Firestore unavailable or slow — auth data is fine
          }
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(getAuth()!, email, password);
    // Audit log sign-in
    const name = cred.user.displayName || cred.user.email || 'User';
    audit.signIn(cred.user.uid, name, 'admin');
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string, role: UserRole) => {
    const cred = await createUserWithEmailAndPassword(getAuth()!, email, password);

    // Optionally save to Firestore (non-blocking, only if enabled)
    if (FIRESTORE_ENABLED) {
      try {
        const { setDoc, doc } = await import('firebase/firestore');
        const db = getDb();
        if (db) {
          await setDoc(doc(db, 'users', cred.user.uid), {
            role,
            fullName,
            email,
            createdAt: new Date().toISOString(),
          });
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(getAuth()!);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
