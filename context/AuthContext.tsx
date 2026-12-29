
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { firebaseClient, FIREBASE_UNAVAILABLE } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { isValidHttpUrl, sanitizeProfileUpdates, normalizeIsoTimestamp } from '../services/securityUtils';
import { handleFirestoreError, OperationType } from '../services/firebaseErrors';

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
    let authGeneration = 0;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const generation = ++authGeneration;
      const isCurrent = () => generation === authGeneration && auth.currentUser === firebaseUser;
      setUser(null);
      setAuthError(null);
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        setIsAuthReady(false);
        const userRef = doc(db, 'users', firebaseUser.uid);
        unsubscribeSnapshot = onSnapshot(userRef, (docSnap) => {
          if (isCurrent() && docSnap.exists()) {
            const data = docSnap.data();
            setUser({
              ...data,
              id: firebaseUser.uid,
              joinedAt: normalizeIsoTimestamp(data.joinedAt),
            } as User);
          }
        }, (error) => {
          if (!isCurrent()) return;
          try {
            handleFirestoreError(error, OperationType.GET);
          } catch (e) {
            setAuthError(e as Error);
          }
        });

        // Initial fetch/create
        try {
          const docSnap = await getDoc(userRef);
          if (!isCurrent()) return;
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
            if (!isCurrent()) return;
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

        } catch (error) {
          if (!isCurrent()) return;
          try {
            handleFirestoreError(error, OperationType.GET);
          } catch (e) {
            setAuthError(e as Error);
          }
        }
        if (isCurrent()) setIsAuthReady(true);
      } else {
        setUser(null);
        setIsAuthReady(true);
      }
    });

    return () => {
      authGeneration++;
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
      unsubscribe();
    };
  }, []);

  const login = async () => {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    const { auth, googleProvider } = firebaseClient;
    await signInWithPopup(auth, googleProvider);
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
        handleFirestoreError(error, OperationType.UPDATE);
      } catch (e) {
        setAuthError(e as Error);
      }
    }
  };

  const logout = async () => {
    if (!firebaseClient) return;
    try {
      await signOut(firebaseClient.auth);
    } catch {
      console.warn("Could not sign out. Please try again.");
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
        handleFirestoreError(error, OperationType.UPDATE);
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
