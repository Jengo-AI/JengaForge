import { collection, doc, getDocs, getDoc, getDocFromServer, setDoc, updateDoc, deleteDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { firebaseClient, FIREBASE_UNAVAILABLE } from '../firebase';
import { handleFirestoreError, OperationType } from './firebaseErrors';
import { TOOLS_REGISTRY } from '../constants';
import { normalizeIsoTimestamp } from './securityUtils';
import { legacyStackId, saveLegacyStackCopy, type LegacyStackDraft } from './legacyStackImport';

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

// Capture the actual Firebase session before copying. Do not derive the owner
// again after an await, even if the destination UI has already switched users.
export function legacyStackDestination(uid: string, email: string) {
  const client = firebaseClient;
  const session = client?.auth.currentUser;
  if (!client || !session || session.uid !== uid || session.email !== email) return null;
  const isCurrent = () => client.auth.currentUser === session;
  return {
    uid,
    isCurrent,
    async save(draft: LegacyStackDraft) {
      const toolIds = filterCanonicalToolIds(draft.toolIds);
      if (!/^[a-f0-9]{64}$/.test(draft.key) || !draft.name || draft.name.length > 99 ||
        toolIds.length !== draft.toolIds.length) throw new Error('Invalid browser draft');
      const id = await legacyStackId(uid, draft.key);
      if (!isCurrent()) throw new Error('Destination session ended');
      const ref = doc(client.db, 'stacks', id);
      const alreadyCopied = async () => {
        try {
          const prior = await getDocFromServer(ref);
          return isCurrent() && prior.exists() && prior.data().id === id && prior.data().userId === uid;
        } catch (error) {
          // Existing rules also deny reads of missing private documents.
          if ((error as { code?: string } | null)?.code === 'permission-denied') return false;
          throw error;
        }
      };
      await saveLegacyStackCopy(isCurrent, alreadyCopied, async () => {
        await setDoc(ref, { id, userId: uid, name: draft.name, toolIds, shared: false,
          createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      });
    },
  };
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
      handleFirestoreError(error, OperationType.LIST);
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
      handleFirestoreError(error, OperationType.GET);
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
      handleFirestoreError(error, OperationType.CREATE);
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
      handleFirestoreError(error, OperationType.UPDATE);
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
      handleFirestoreError(error, OperationType.DELETE);
      return false;
    }
  }
};
