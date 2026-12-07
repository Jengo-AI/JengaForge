export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function firebaseErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  return typeof error.code === 'string' ? error.code : undefined;
}

export function authFailureMessage(error: unknown): string {
  switch (firebaseErrorCode(error)) {
    case 'auth/popup-blocked': return 'Allow pop-ups for JengaForge and try again.';
    case 'auth/network-request-failed': return 'Could not reach the sign-in service. Check your connection and try again.';
    case 'auth/unauthorized-domain': return 'Google sign-in is unavailable on this address.';
    default: return 'Google sign-in didn’t finish. Please try again.';
  }
}

export function firestoreFailureMessage(error: unknown, operation: OperationType): string {
  switch (firebaseErrorCode(error)) {
    case 'permission-denied': return 'You don’t have access to do that.';
    case 'unauthenticated': return 'Please sign in and try again.';
    case 'unavailable':
    case 'deadline-exceeded': return 'Storage is temporarily unavailable. Please try again.';
    default: return `Could not ${operation} right now. Please try again.`;
  }
}

export function handleFirestoreError(error: unknown, operation: OperationType): never {
  // Do not pass raw provider errors, document IDs, or user records to logs or the UI.
  throw new Error(firestoreFailureMessage(error, operation));
}
