import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { firebaseClient, FIREBASE_UNAVAILABLE } from '../firebase';
import { handleFirestoreError, OperationType } from '../context/AuthContext';
import { TOOLS_REGISTRY } from '../constants';
import { normalizeIsoTimestamp } from './securityUtils';

export interface UserStack {
  id: string;
  userId: string;
  name: string;
  toolIds: string[];
  createdAt: string;
  updatedAt: string;
  shared: boolean;
}

const CANONICAL_TOOL_IDS = new Set<string>(TOOLS_REGISTRY.map(t => t.id));

export function filterCanonicalToolIds(ids: unknown[]): string[] {
  if (!Array.isArray(ids)) return [];
  return ids
    .filter((id): id is string => typeof id === 'string' && CANONICAL_TOOL_IDS.has(id.trim()))
    .map(id => id.trim())
    .slice(0, 100);
}

export const stackService = {
  async getUserStacks(userId: string): Promise<UserStack[]> {
    if (!userId || !firebaseClient) return [];
    const { db } = firebaseClient;
    try {
      const q = query(collection(db, 'stacks'), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          shared: data.shared === true,
          createdAt: normalizeIsoTimestamp(data.createdAt),
          updatedAt: normalizeIsoTimestamp(data.updatedAt),
        } as UserStack;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'stacks');
      return [];
    }
  },

  async getStackById(stackId: string): Promise<UserStack | null> {
    if (!firebaseClient) return null;
    const { db } = firebaseClient;
    try {
      const docRef = doc(db, 'stacks', stackId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          ...data,
          shared: data.shared === true,
          createdAt: normalizeIsoTimestamp(data.createdAt),
          updatedAt: normalizeIsoTimestamp(data.updatedAt),
        } as UserStack;
      }
      return null;
    } catch (error) {
      if ((error as { code?: string } | null)?.code === 'permission-denied') return null;
      handleFirestoreError(error, OperationType.GET, `stacks/${stackId}`);
      return null;
    }
  },

  async createStack(name: string, initialToolIds: string[] = []): Promise<UserStack> {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    const { db, auth } = firebaseClient;
    const verifiedUid = auth.currentUser?.uid;
    if (!verifiedUid) throw new Error("Authenticated session is required to create a stack");
    
    // Strict registry validation: only canonical registered tools are persisted
    const validatedToolIds = filterCanonicalToolIds(initialToolIds);
    const sanitizedName = name.trim().slice(0, 99) || "Custom Workflow Stack";

    try {
      const newStackRef = doc(collection(db, 'stacks'));
      const payload = {
        id: newStackRef.id,
        userId: verifiedUid,
        name: sanitizedName,
        toolIds: validatedToolIds,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(newStackRef, payload);
      return {
        id: newStackRef.id,
        userId: verifiedUid,
        name: sanitizedName,
        toolIds: validatedToolIds,
        shared: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `stacks`);
      throw error;
    }
  },

  async updateStackTools(stackId: string, toolIds: string[]): Promise<boolean> {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    const { db } = firebaseClient;
    const validatedToolIds = filterCanonicalToolIds(toolIds);
    try {
      const docRef = doc(db, 'stacks', stackId);
      await updateDoc(docRef, { 
        toolIds: validatedToolIds,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `stacks/${stackId}`);
      return false;
    }
  },

  async setStackSharing(stackId: string, shared: boolean): Promise<void> {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    await updateDoc(doc(firebaseClient.db, 'stacks', stackId), { shared, updatedAt: serverTimestamp() });
  },

  async deleteStack(stackId: string): Promise<boolean> {
    if (!firebaseClient) throw new Error(FIREBASE_UNAVAILABLE);
    const { db } = firebaseClient;
    try {
      const docRef = doc(db, 'stacks', stackId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `stacks/${stackId}`);
      return false;
    }
  }
};
