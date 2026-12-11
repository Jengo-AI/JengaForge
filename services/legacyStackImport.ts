export const LEGACY_STACK_KEY = 'user_stacks';
export const LEGACY_IMPORT_KEY = 'jengaforge.legacy-stack-import.v1';

export interface LegacyStackDraft {
  key: string;
  name: string;
  toolIds: string[];
}
type Receipt = { uid: string; status: 'pending' | 'saved' };
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
type LegacyImportInput = {
  storage: StoragePort;
  account: { uid: string; isCurrent: () => boolean };
  selected: ReadonlySet<string>;
  validTools: (ids: string[]) => string[];
  save: (draft: LegacyStackDraft) => Promise<void>;
};

function readReceipts(storage: StoragePort): Map<string, Receipt> {
  const raw = storage.getItem(LEGACY_IMPORT_KEY);
  if (raw === null) return new Map();
  const entries: unknown = JSON.parse(raw);
  if (!Array.isArray(entries)) throw new Error('Invalid import receipts');
  const receipts = new Map<string, Receipt>();
  for (const entry of entries) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !/^[a-f0-9]{64}$/.test(entry[0]) ||
      !entry[1] || typeof entry[1].uid !== 'string' || !entry[1].uid ||
      !['pending', 'saved'].includes(entry[1].status)) {
      throw new Error('Invalid import receipt');
    }
    receipts.set(entry[0], { uid: entry[1].uid, status: entry[1].status });
  }
  return receipts;
}

async function hash(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function legacyStackId(uid: string, draftKey: string): Promise<string> {
  return 'legacy-' + await hash(`${uid}:${draftKey}`);
}

export async function readLegacyStackDrafts(
  storage: StoragePort,
  uid: string,
  validTools: (ids: string[]) => string[],
) {
  const result = { drafts: [] as LegacyStackDraft[], unavailable: 0 };
  const raw = storage.getItem(LEGACY_STACK_KEY);
  if (raw === null) return result;
  const rows: unknown = JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('Invalid browser drafts');
  const receipts = readReceipts(storage);
  const seen = new Set<string>();
  for (const row of rows) {
    const key = await hash(JSON.stringify(row));
    if (seen.has(key)) continue;
    seen.add(key);
    const receipt = receipts.get(key);
    if (receipt?.status === 'saved') continue;
    if (receipt && receipt.uid !== uid) {
      result.unavailable++;
      continue;
    }
    const name = typeof row?.name === 'string' ? row.name.trim() : '';
    const rawIds: unknown = row?.toolIds ?? row?.tools ?? [];
    const ids = Array.isArray(rawIds)
      ? rawIds.map(tool => typeof tool === 'string' ? tool.trim() : typeof tool?.id === 'string' ? tool.id.trim() : '')
      : null;
    if (!name || name.length > 99 || !ids || ids.length > 100 || validTools(ids).length !== ids.length) {
      result.unavailable++;
      continue;
    }
    result.drafts.push({ key, name, toolIds: ids });
  }
  return result;
}

// Call while holding the same-origin Web Lock. The source is never removed or
// rewritten, even after a confirmed copy; receipts prevent repeated imports.
export async function importSelectedLegacyStacks({
  storage, account, selected, validTools, save,
}: LegacyImportInput) {
  const outcome = { saved: 0, failed: 0, interrupted: false };
  if (selected.size === 0) return outcome;
  const queue = (await readLegacyStackDrafts(storage, account.uid, validTools)).drafts
    .filter(draft => selected.has(draft.key));
  const receipts = readReceipts(storage);
  const record = (key: string, status: Receipt['status']) => {
    receipts.set(key, { uid: account.uid, status });
    storage.setItem(LEGACY_IMPORT_KEY, JSON.stringify(Array.from(receipts)));
  };

  for (const draft of queue) {
    if (!account.isCurrent()) {
      outcome.interrupted = true;
      break;
    }
    // Record which account authorized the save before issuing any request.
    // An unacknowledged write can subsequently be retried only by that account.
    record(draft.key, 'pending');
    let confirmed = false;
    try {
      await save(draft);
      confirmed = true;
    } catch {
      outcome.failed++;
    }
    if (!account.isCurrent()) {
      outcome.interrupted = true;
      break;
    }
    if (confirmed) {
      record(draft.key, 'saved');
      outcome.saved++;
    }
  }
  return outcome;
}

export async function runExclusiveLegacyStackImport(
  locks: Pick<LockManager, 'request'> | undefined,
  input: LegacyImportInput,
) {
  if (!locks) throw new Error('Browser does not support safe draft import');
  return locks.request('jengaforge.legacy-stack-import', () => importSelectedLegacyStacks(input));
}

// Only an authoritative lookup counts as a previous success. A later edited
// cloud copy remains untouched. A create racing another copy can be reconciled
// by checking again; the Firestore update rules preserve immutable createdAt.
export async function saveLegacyStackCopy(
  isCurrent: () => boolean,
  alreadyCopied: () => Promise<boolean>,
  create: () => Promise<void>,
) {
  if (!isCurrent()) throw new Error('Destination session ended');
  const exists = await alreadyCopied();
  if (!isCurrent()) throw new Error('Destination session ended');
  if (exists) return;
  try {
    await create();
  } catch (error) {
    if (!isCurrent() || !(await alreadyCopied()) || !isCurrent()) throw error;
  }
}
