
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { firebaseClient, FIREBASE_UNAVAILABLE, isProductionFirebase } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { isValidHttpUrl, sanitizeProfileUpdates, normalizeIsoTimestamp } from '../services/securityUtils';
import { stackService } from '../services/stackService';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const auth = firebaseClient?.auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AuthContextType {
  user: User | null;
  login: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  logout: () => void;
  toggleSavedTool: (toolId: string) => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isAuthReady: boolean;
  authError: Error | null;
  isSignInAvailable: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(firebaseClient === null);
  const [authError, setAuthError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firebaseClient) return;
    const { auth, db } = firebaseClient;
    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        unsubscribeSnapshot = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser({
              ...data,
              id: firebaseUser.uid,
              joinedAt: normalizeIsoTimestamp(data.joinedAt),
            } as User);
          }
        }, (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          } catch (e) {
            setAuthError(e as Error);
          }
        });

        // Initial fetch/create
        try {
          const docSnap = await getDoc(userRef);
          if (!docSnap.exists()) {
            const fallbackAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`;
            const rawAvatar = firebaseUser.photoURL?.trim() || '';
            const safeAvatar = rawAvatar && isValidHttpUrl(rawAvatar, true) ? rawAvatar : fallbackAvatar;
            const safeName = (firebaseUser.displayName?.trim() || 'Anonymous User').slice(0, 99);

            const firestorePayload = {
              id: firebaseUser.uid,
              name: safeName,
              email: firebaseUser.email || '',
              avatar: safeAvatar,
              joinedAt: serverTimestamp(),
              savedToolIds: [],
              masteryLevel: 1,
              stacksCreated: 0
            };
            await setDoc(userRef, firestorePayload);
            setUser({
              ...firestorePayload,
              joinedAt: new Date().toISOString(),
            });
          } else {
            const data = docSnap.data();
            setUser({
              ...data,
              id: firebaseUser.uid,
              joinedAt: normalizeIsoTimestamp(data.joinedAt),
            } as User);
          }

          // Migrate any legacy local storage stacks to user's Firestore collection
          try {
            const legacyLocalStacks = isProductionFirebase ? localStorage.getItem('user_stacks') : null;
            if (legacyLocalStacks) {
              const parsed = JSON.parse(legacyLocalStacks);
              if (Array.isArray(parsed) && parsed.length > 0) {
                for (const stack of parsed) {
                  if (stack?.name) {
                    await stackService.createStack(stack.name, stack.toolIds || stack.tools || []);
                  }
                }
              }
              localStorage.removeItem('user_stacks');
            }
          } catch (migError) {
            console.error("Local stack migration error:", migError instanceof Error ? migError.message : "Unknown error");
            if (isProductionFirebase) localStorage.removeItem('user_stacks');
          }
        } catch (error) {
          try {
            handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          } catch (e) {
            setAuthError(e as Error);
          }
        }
        setIsAuthReady(true);
      } else {
        setUser(null);
        setIsAuthReady(true);
      }
    });

    return () => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
      unsubscribe();
    };
  }, []);

  const login = async () => {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    const { auth, googleProvider } = firebaseClient;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user || !firebaseClient) return;
    const { db } = firebaseClient;
    try {
      const allowedUpdates = sanitizeProfileUpdates(updates);

      if (Object.keys(allowedUpdates).length === 0) return;

      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, allowedUpdates);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.id}`);
      } catch (e) {
        setAuthError(e as Error);
      }
    }
  };

  const logout = async () => {
    if (!firebaseClient) return;
    try {
      await signOut(firebaseClient.auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const toggleSavedTool = async (toolId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!firebaseClient) return;
    const { db } = firebaseClient;
    const isSaved = user.savedToolIds.includes(toolId);
    const updatedIds = isSaved 
      ? user.savedToolIds.filter(id => id !== toolId)
      : [...user.savedToolIds, toolId];

    try {
      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, { savedToolIds: updatedIds });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.id}`);
      } catch (e) {
        setAuthError(e as Error);
      }
    }
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider value={{ 
      user, login, updateProfile, logout, toggleSavedTool, 
      isAuthModalOpen, openAuthModal, closeAuthModal, isAuthReady, authError,
      isSignInAvailable: firebaseClient !== null
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
