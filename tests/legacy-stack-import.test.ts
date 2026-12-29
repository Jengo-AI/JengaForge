import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEGACY_IMPORT_KEY, LEGACY_STACK_KEY, importSelectedLegacyStacks, legacyStackId, readLegacyStackDrafts, runExclusiveLegacyStackImport, saveLegacyStackCopy } from '../services/legacyStackImport';

const validTools = (ids: string[]) => ids.filter(id => id === 'whizi');
const fixture = () => {
  const raw = JSON.stringify([
    { name: 'First', toolIds: ['whizi'] },
    { name: 'Second', tools: [{ id: 'whizi' }] },
    { name: 'Third', toolIds: [] },
    { name: 'Unknown tool', toolIds: ['retired-from-catalog'] },
  ]);
  const values = new Map([[LEGACY_STACK_KEY, raw]]);
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  return { storage, raw };
};
const link = (uid: string, isCurrent = () => true) => ({ uid, isCurrent });

test('reading legacy drafts or submitting no selection does not write or claim them', async () => {
  const { storage, raw } = fixture();
  const review = await readLegacyStackDrafts(storage, 'alice', validTools);
  assert.deepEqual(review.drafts.map(draft => draft.name), ['First', 'Second', 'Third']);
  assert.equal(review.unavailable, 1);
  await importSelectedLegacyStacks({ storage, account: link('alice'), selected: new Set(), validTools, save: async () => assert.fail('unexpected write') });
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
  assert.equal(storage.getItem(LEGACY_IMPORT_KEY), null);
});

test('copies only the selected records; a failed record stays retryable by its original destination', async () => {
  const { storage, raw } = fixture();
  const { drafts } = await readLegacyStackDrafts(storage, 'alice', validTools);
  const visited: string[] = [];
  const result = await importSelectedLegacyStacks({
    storage, account: link('alice'), selected: new Set(drafts.slice(0, 2).map(draft => draft.key)), validTools,
    save: async draft => {
      visited.push(draft.name);
      if (draft.name === 'Second') throw new Error('temporary offline');
    },
  });
  assert.deepEqual(result, { saved: 1, failed: 1, interrupted: false });
  assert.deepEqual(visited, ['First', 'Second']);
  assert.deepEqual((await readLegacyStackDrafts(storage, 'alice', validTools)).drafts.map(draft => draft.name), ['Second', 'Third']);
  assert.deepEqual((await readLegacyStackDrafts(storage, 'bob', validTools)).drafts.map(draft => draft.name), ['Third']);
  let retries = 0;
  await importSelectedLegacyStacks({ storage, account: link('alice'), selected: new Set([drafts[1].key]), validTools,
    save: async draft => { assert.equal(draft.key, drafts[1].key); retries++; } });
  assert.equal(retries, 1);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
});

test('a session switch mid-write records no success or second attempt and does not reassign the pending copy', async () => {
  const { storage, raw } = fixture();
  const { drafts } = await readLegacyStackDrafts(storage, 'alice', validTools);
  let current = true;
  const saved: string[] = [];
  const first = await importSelectedLegacyStacks({
    storage, account: link('alice', () => current),
    selected: new Set(drafts.map(draft => draft.key)), validTools,
    save: async draft => { saved.push(draft.name); current = false; },
  });
  assert.deepEqual(first, { saved: 0, failed: 0, interrupted: true });
  assert.deepEqual(saved, ['First']);
  await importSelectedLegacyStacks({ storage, account: link('bob'), selected: new Set([drafts[0].key]), validTools,
    save: async () => assert.fail('pending draft must not be reassigned') });
  assert.equal((await readLegacyStackDrafts(storage, 'alice', validTools)).drafts[0].key, drafts[0].key);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
});

test('a stale selection cannot silently copy a changed record', async () => {
  const { storage } = fixture();
  const first = (await readLegacyStackDrafts(storage, 'alice', validTools)).drafts[0];
  storage.setItem(LEGACY_STACK_KEY, JSON.stringify([{ name: 'Edited', tools: ['whizi'] }]));
  const result = await importSelectedLegacyStacks({
    storage, account: link('alice'), selected: new Set([first.key]), validTools,
    save: async () => assert.fail('reviewed content changed'),
  });
  assert.deepEqual(result, { saved: 0, failed: 0, interrupted: false });
  assert.equal(storage.getItem(LEGACY_IMPORT_KEY), null);
});

test('failed browser receipt writes prevent the cloud copy', async () => {
  const { storage, raw } = fixture();
  const first = (await readLegacyStackDrafts(storage, 'alice', validTools)).drafts[0];
  await assert.rejects(importSelectedLegacyStacks({
    storage: { ...storage, setItem: () => { throw new Error('Browser storage full'); } }, account: link('alice'),
    selected: new Set([first.key]), validTools, save: async () => assert.fail('claim was not saved'),
  }), /Browser storage full/);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
});

test('an interrupted retry uses the same private document ID only for its original destination', async () => {
  const { storage } = fixture();
  const [draft] = (await readLegacyStackDrafts(storage, 'alice', validTools)).drafts;
  const first = await legacyStackId('alice', draft.key);
  assert.match(first, /^legacy-[a-f0-9]{64}$/);
  assert.equal(await legacyStackId('alice', draft.key), first);
  assert.notEqual(await legacyStackId('bob', draft.key), first);
});

test('malformed drafts, corrupted receipts and inaccessible storage fail without touching originals', async () => {
  const { storage } = fixture();
  storage.setItem(LEGACY_STACK_KEY, '{invalid');
  await assert.rejects(readLegacyStackDrafts(storage, 'alice', validTools), SyntaxError);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), '{invalid');
  const { storage: corrupt, raw } = fixture();
  corrupt.setItem(LEGACY_IMPORT_KEY, JSON.stringify([['bad-hash', { uid: 'alice', status: 'saved' }]]));
  await assert.rejects(readLegacyStackDrafts(corrupt, 'alice', validTools), /Invalid import receipt/);
  assert.equal(corrupt.getItem(LEGACY_STACK_KEY), raw);
  const blockedStorage = { ...corrupt, getItem: () => { throw new Error('Storage blocked'); } };
  await assert.rejects(readLegacyStackDrafts(blockedStorage, 'alice', validTools), /Storage blocked/);
});

test('a browser without Web Locks cannot copy selected drafts', async () => {
  const { storage, raw } = fixture();
  const [draft] = (await readLegacyStackDrafts(storage, 'alice', validTools)).drafts;
  await assert.rejects(runExclusiveLegacyStackImport(undefined, {
    storage, account: link('alice'), selected: new Set([draft.key]), validTools,
    save: async () => assert.fail('unsafe browser must not write to cloud'),
  }), /does not support/);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
  assert.equal(storage.getItem(LEGACY_IMPORT_KEY), null);
});

test('tabs serialize on one lock and a different account cannot take over a pending copy', async () => {
  const { storage, raw } = fixture();
  const [draft] = (await readLegacyStackDrafts(storage, 'alice', validTools)).drafts;
  const selected = new Set([draft.key]);
  let tail = Promise.resolve<unknown>(undefined);
  const locks = {
    request: ((key: string, action: () => Promise<unknown>) => {
      assert.equal(key, 'jengaforge.legacy-stack-import');
      const pending = tail.then(action);
      tail = pending.catch(() => {});
      return pending;
    }) as LockManager['request'],
  };
  const [alice, bob] = await Promise.all([
    runExclusiveLegacyStackImport(locks, { storage, selected, validTools, account: link('alice'),
      save: async () => { throw new Error('Network failed'); } }),
    runExclusiveLegacyStackImport(locks, { storage, selected, validTools, account: link('bob'),
      save: async () => assert.fail('second tab cannot claim pending original') }),
  ]);
  assert.equal(alice.failed, 1);
  assert.equal(bob.saved, 0);
  assert.equal(storage.getItem(LEGACY_STACK_KEY), raw);
});

test('retry acknowledges an existing copy without replacing its newer cloud content', async () => {
  const cloud = { name: 'Edited after first successful copy', shared: true };
  await saveLegacyStackCopy(() => true, async () => Boolean(cloud.name),
    async () => assert.fail('already copied stacks must not be updated'));
  assert.deepEqual(cloud, { name: 'Edited after first successful copy', shared: true });
  let lookups = 0;
  await saveLegacyStackCopy(() => true, async () => ++lookups > 1,
    async () => { throw new Error('Simulated concurrent creation conflict'); });
  assert.equal(lookups, 2);
});

test('a sign-out during authoritative lookup prevents the create', async () => {
  let signedIn = true;
  await assert.rejects(saveLegacyStackCopy(() => signedIn, async () => {
    signedIn = false;
    return false;
  }, async () => assert.fail('write must remain bound to captured identity')), /session ended/);
});
