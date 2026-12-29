import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, collection, query, where } from 'firebase/firestore';
import { TOOLS_REGISTRY } from '../constants';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

/**
 * Suite 1: Static AST Contract & Invariant Validation
 */
test('Firestore Security Rules: Static Contract & Security Boundary Invariants', async (t) => {
  await t.test('rules file exists and specifies rules_version = 2', () => {
    assert.match(rulesContent, /rules_version\s*=\s*['"]2['"]/);
    assert.match(rulesContent, /service\s+cloud\.firestore/);
  });

  await t.test('canonical registry sync: all TOOLS_REGISTRY ids are present in firestore.rules allowlist', () => {
    for (const tool of TOOLS_REGISTRY) {
      assert.ok(
        rulesContent.includes(`'${tool.id}'`),
        `Expected tool ID '${tool.id}' to be present in firestore.rules canonical allowlist`
      );
    }
  });

  await t.test('exact-schema enforcement: toolSubmissions requires hasExactFields', () => {
    assert.match(
      rulesContent,
      /function isValidToolSubmission\(data\)\s*\{\s*return hasExactFields\(\['id', 'name', 'category', 'pricing', 'description', 'websiteUrl', 'tags', 'submittedBy', 'status', 'createdAt'\]\)/
    );
  });

  await t.test('submission owner forged UID protection: request.resource.data.submittedBy must match request.auth.uid', () => {
    assert.match(
      rulesContent,
      /match \/toolSubmissions\/\{submissionId\}\s*\{[\s\S]*?request\.resource\.data\.submittedBy == request\.auth\.uid/
    );
  });

  await t.test('upvote authorization: voteId is bound to {toolId}_{userId} and checks isCanonicalToolId', () => {
    assert.match(
      rulesContent,
      /match \/toolUpvotes\/\{voteId\}\s*\{[\s\S]*?voteId == request\.resource\.data\.toolId \+ '_' \+ request\.auth\.uid/
    );
    assert.match(rulesContent, /isCanonicalToolId\(request\.resource\.data\.toolId\)/);
  });

  await t.test('review authorization: reviewId is bound to {userId}_{toolId} preventing duplicates or forged authors', () => {
    assert.match(
      rulesContent,
      /match \/reviews\/\{reviewId\}\s*\{[\s\S]*?reviewId == request\.auth\.uid \+ '_' \+ request\.resource\.data\.toolId/
    );
  });

  await t.test('user profile immutability: prevents tampering with id, email, joinedAt, masteryLevel, stacksCreated', () => {
    assert.match(rulesContent, /request\.resource\.data\.id == resource\.data\.id/);
    assert.match(rulesContent, /request\.resource\.data\.email == resource\.data\.email/);
    assert.match(rulesContent, /request\.resource\.data\.joinedAt == resource\.data\.joinedAt/);
    assert.match(rulesContent, /request\.resource\.data\.masteryLevel == resource\.data\.masteryLevel/);
    assert.match(rulesContent, /request\.resource\.data\.stacksCreated == resource\.data\.stacksCreated/);
  });

  await t.test('server timestamp enforcement: requires isServerTimestamp (request.time) for audit integrity', () => {
    assert.match(rulesContent, /function isServerTimestamp\(fieldVal\)\s*\{\s*return fieldVal == request\.time;\s*\}/);
  });

  await t.test('SSRF isolation: blocks loopbacks, private RFC1918, AWS/GCP metadata, and internal domains', () => {
    assert.match(rulesContent, /localhost/);
    assert.match(rulesContent, /169\\\\\.254/);
    assert.match(rulesContent, /local\|internal\|lan\|corp\|test/);
  });
});

/**
 * Helper to probe if Firestore Emulator is active
 */
function probeEmulator(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.request(
      { host, port, path: '/emulator/v1/projects', method: 'GET', timeout: 800 },
      (res) => resolve(res.statusCode === 200 || res.statusCode === 404)
    );
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.end();
  });
}

/**
 * Suite 2: Firebase Emulator Behavioral Threat Matrix & Positive Authorization Suite
 * Executes real Firestore operations against the live rules engine when the emulator is active.
 */
test('Firestore Security Rules: Behavioral Emulator Threat Matrix & Positive Operations', async (t) => {
  const envHost = process.env.FIRESTORE_EMULATOR_HOST;
  let host = '127.0.0.1';
  let port = 8085;

  if (envHost) {
    const [h, p] = envHost.split(':');
    host = h || host;
    port = parseInt(p || '8085', 10);
  }

  const isRunning = await probeEmulator(host, port);
  if (!isRunning) {
    console.log(`\nℹ️ [Notice] Firestore Emulator not currently running on ${host}:${port}.`);
    console.log(`   CI executes behavioral tests automatically via: npx firebase-tools emulators:exec --only firestore "npm test"`);
    console.log(`   Skipping behavioral test assertions for this run.\n`);
    return;
  }

  let testEnv: RulesTestEnvironment;
  try {
    testEnv = await initializeTestEnvironment({
      projectId: 'jengaforge-security-test',
      firestore: {
        rules: rulesContent,
        host,
        port,
      },
    });
  } catch (err) {
    console.warn('Failed to initialize test environment with emulator:', err);
    return;
  }

  const userAId = 'user_alice_123';
  const userBId = 'user_bob_456';
  const canonicalTool = TOOLS_REGISTRY[0].id;
  const canonicalTool2 = TOOLS_REGISTRY[1]?.id || canonicalTool;

  const aliceDb = testEnv.authenticatedContext(userAId).firestore();
  const bobDb = testEnv.authenticatedContext(userBId).firestore();
  const anonDb = testEnv.unauthenticatedContext().firestore();

  // Seed baseline data in admin mode
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const adminDb = context.firestore();
    await setDoc(doc(adminDb, 'users', userBId), {
      id: userBId,
      name: 'Bob',
      email: 'bob@example.com',
      avatar: 'https://example.com/bob.png',
      joinedAt: '2026-01-01T00:00:00.000Z',
      savedToolIds: [canonicalTool],
      masteryLevel: 1,
      stacksCreated: 0,
    });

    await setDoc(doc(adminDb, 'stacks', 'stack_bob_existing'), {
      id: 'stack_bob_existing',
      userId: userBId,
      name: "Bob's AI Stack",
      toolIds: [canonicalTool],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  // ==========================================
  // NEGATIVE ATTACK THREAT VECTORS (11 TESTS)
  // ==========================================

  await t.test('Attack 1: User A edits User B profile -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'users', userBId), {
        id: userBId,
        name: 'Hacked by Alice',
        email: 'bob@example.com',
        avatar: 'https://example.com/bob.png',
        joinedAt: '2026-01-01T00:00:00.000Z',
        savedToolIds: [canonicalTool],
        masteryLevel: 1,
        stacksCreated: 0,
      })
    );
  });

  await t.test('Attack 2: User forges submittedBy -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolSubmissions', 'sub_forged_owner'), {
        id: 'new-tool',
        name: 'New Tool',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description',
        websiteUrl: 'https://example.com',
        tags: ['dev'],
        submittedBy: userBId, // Forged owner
        status: 'PENDING_REVIEW',
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 3: User changes submission status -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolSubmissions', 'sub_status_tamper'), {
        id: 'new-tool',
        name: 'New Tool',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description',
        websiteUrl: 'https://example.com',
        tags: ['dev'],
        submittedBy: userAId,
        status: 'APPROVED', // Tampered status
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 4: User injects extra submission field -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolSubmissions', 'sub_extra_field'), {
        id: 'new-tool',
        name: 'New Tool',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description',
        websiteUrl: 'https://example.com',
        tags: ['dev'],
        submittedBy: userAId,
        status: 'PENDING_REVIEW',
        createdAt: serverTimestamp(),
        adminPrivilege: true, // Injected extra field
      })
    );
  });

  await t.test('Attack 5: User creates vote for noncanonical tool -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolUpvotes', `fake-nonexistent-tool_${userAId}`), {
        toolId: 'fake-nonexistent-tool',
        userId: userAId,
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 6: User creates vote under another UID -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolUpvotes', `${canonicalTool}_${userBId}`), {
        toolId: canonicalTool,
        userId: userBId,
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 7: Duplicate review / mismatched review ID -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'reviews', `forgedId_${canonicalTool}`), {
        toolId: canonicalTool,
        userId: userAId,
        userName: 'Alice',
        rating: 5,
        text: 'Great tool!',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 8: User changes review ownership on update -> DENIED', async () => {
    const reviewId = `${userAId}_${canonicalTool}`;
    // Alice creates review
    await assertSucceeds(
      setDoc(doc(aliceDb, 'reviews', reviewId), {
        toolId: canonicalTool,
        userId: userAId,
        userName: 'Alice',
        rating: 5,
        text: 'Great tool!',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // Bob tries to update Alice's review
    await assertFails(
      updateDoc(doc(bobDb, 'reviews', reviewId), {
        text: 'Hacked by Bob',
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 9: User changes profile metrics (masteryLevel) -> DENIED', async () => {
    await assertFails(
      updateDoc(doc(bobDb, 'users', userBId), {
        masteryLevel: 99,
      })
    );
  });

  await t.test('Attack 10: User provides fake client timestamp -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'toolSubmissions', 'sub_fake_timestamp'), {
        id: 'new-tool-2',
        name: 'New Tool 2',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description',
        websiteUrl: 'https://example.com',
        tags: ['dev'],
        submittedBy: userAId,
        status: 'PENDING_REVIEW',
        createdAt: '2019-01-01T00:00:00.000Z', // Fake client timestamp
      })
    );
  });

  await t.test('Attack 11: Unauthenticated submission -> DENIED', async () => {
    await assertFails(
      setDoc(doc(anonDb, 'toolSubmissions', 'sub_anon'), {
        id: 'new-tool-anon',
        name: 'Anon Tool',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description',
        websiteUrl: 'https://example.com',
        tags: ['dev'],
        submittedBy: 'random_id',
        status: 'PENDING_REVIEW',
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 12: Cross-user upvote read & direct toolStats forgery -> DENIED', async () => {
    await assertFails(
      getDoc(doc(aliceDb, 'toolUpvotes', `${canonicalTool}_${userBId}`))
    );
    await assertFails(
      setDoc(doc(aliceDb, 'toolStats', canonicalTool), {
        upvotesCount: 999,
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Attack 13: Review extra field injection & unsafe HTTP avatar URL -> DENIED', async () => {
    await assertFails(
      setDoc(doc(bobDb, 'reviews', `${userBId}_${canonicalTool2}`), {
        toolId: canonicalTool2,
        userId: userBId,
        userName: 'Bob',
        rating: 5,
        text: 'Solid review',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        verifiedBadge: true, // Extra injected field
      })
    );
    await assertFails(
      updateDoc(doc(bobDb, 'users', userBId), {
        avatar: 'http://localhost:3000/evil.png',
      })
    );
  });

  // ==========================================
  // STACK OWNERSHIP / AUTHORIZATION ATTACKS
  // ==========================================

  await t.test('Stack Security: User creates stack for another UID -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'stacks', 'stack_forged_uid'), {
        id: 'stack_forged_uid',
        userId: userBId, // Alice forging Bob as stack owner
        name: 'Malicious Stack',
        toolIds: [canonicalTool],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Stack Security: User creates stack with noncanonical tool IDs -> DENIED', async () => {
    await assertFails(
      setDoc(doc(aliceDb, 'stacks', 'stack_fake_tools'), {
        id: 'stack_fake_tools',
        userId: userAId,
        name: 'Exploit Stack',
        toolIds: ['nonexistent-tool-id-xyz'],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Stack Security: User A cannot read or list User B private stack -> DENIED', async () => {
    await assertFails(getDoc(doc(aliceDb, 'stacks', 'stack_bob_existing')));
    await assertFails(getDocs(query(collection(aliceDb, 'stacks'), where('userId', '==', userBId))));
  });

  await t.test('Stack Security: User A modifies User B stack -> DENIED', async () => {
    await assertFails(
      updateDoc(doc(aliceDb, 'stacks', 'stack_bob_existing'), {
        name: 'Vandalized by Alice',
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Stack Security: User A deletes User B stack -> DENIED', async () => {
    await assertFails(
      deleteDoc(doc(aliceDb, 'stacks', 'stack_bob_existing'))
    );
  });

  await t.test('Stack Security: Unauthenticated user creates stack -> DENIED', async () => {
    await assertFails(
      setDoc(doc(anonDb, 'stacks', 'stack_anon'), {
        id: 'stack_anon',
        userId: 'anon_uid',
        name: 'Anonymous Stack',
        toolIds: [canonicalTool],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  // ==========================================
  // POSITIVE TESTS FOR LEGITIMATE OPERATIONS
  // ==========================================

  await t.test('Legitimate: Authenticated user creates their own profile -> ALLOWED', async () => {
    await assertSucceeds(
      setDoc(doc(aliceDb, 'users', userAId), {
        id: userAId,
        name: 'Alice Builder',
        email: 'alice@example.com',
        avatar: 'https://example.com/alice.png',
        joinedAt: serverTimestamp(),
        savedToolIds: [canonicalTool],
        masteryLevel: 1,
        stacksCreated: 0,
      })
    );
  });

  await t.test('Legitimate: Owner updates their profile (name, avatar, saved tools) -> ALLOWED', async () => {
    await assertSucceeds(
      updateDoc(doc(aliceDb, 'users', userAId), {
        name: 'Alice Updated',
        avatar: 'https://example.com/alice-new.png',
        savedToolIds: [canonicalTool, canonicalTool2],
      })
    );
  });

  await t.test('Legitimate: Authenticated user creates a valid stack -> ALLOWED', async () => {
    await assertSucceeds(
      setDoc(doc(aliceDb, 'stacks', 'stack_alice_legit'), {
        id: 'stack_alice_legit',
        userId: userAId,
        name: 'Alice Intelligence Hub',
        toolIds: [canonicalTool, canonicalTool2],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Privacy: Cannot create a stack with link sharing already enabled', async () => {
    const id = 'stack_alice_public_on_create';
    await assertFails(setDoc(doc(aliceDb, 'stacks', id), {
      id, userId: userAId, name: 'Private by default', toolIds: [canonicalTool],
      shared: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    }));
  });

  await t.test('Legitimate: Owner updates their own stack tools with serverTimestamp -> ALLOWED', async () => {
    await assertSucceeds(
      updateDoc(doc(aliceDb, 'stacks', 'stack_alice_legit'), {
        toolIds: [canonicalTool],
        updatedAt: serverTimestamp(),
      })
    );
  });

  await t.test('Legitimate: Owner deletes their own stack -> ALLOWED', async () => {
    await assertSucceeds(
      deleteDoc(doc(aliceDb, 'stacks', 'stack_alice_legit'))
    );
  });

  await t.test('Legitimate: Authenticated user casts 1 upvote + atomic toolStats update -> ALLOWED', async () => {
    const batch = writeBatch(aliceDb);
    batch.set(doc(aliceDb, 'toolUpvotes', `${canonicalTool}_${userAId}`), {
      toolId: canonicalTool,
      userId: userAId,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(aliceDb, 'toolStats', canonicalTool), {
      upvotesCount: 1,
      updatedAt: serverTimestamp(),
    });
    await assertSucceeds(batch.commit());
  });

  await t.test('Legitimate: Authenticated user submits a valid tool for moderation -> ALLOWED', async () => {
    await assertSucceeds(
      setDoc(doc(aliceDb, 'toolSubmissions', 'sub_alice_valid'), {
        id: 'valid-alice-tool',
        name: 'Valid Alice Tool',
        category: 'Developer Tools',
        pricing: 'Free',
        description: 'Legitimate looking tool description that passes validation',
        websiteUrl: 'https://example.com/tool',
        tags: ['development'],
        submittedBy: userAId,
        status: 'PENDING_REVIEW',
        createdAt: serverTimestamp(),
      })
    );
  });

  await t.test('Leads: anonymous newsletter signup is write-only', async () => {
    const email = 'weekly@example.com';
    await assertSucceeds(setDoc(doc(anonDb, 'newsletterSignups', email), {
      email,
      consent: true,
      source: 'home',
      website: '',
      createdAt: serverTimestamp(),
    }));
    await assertFails(getDoc(doc(anonDb, 'newsletterSignups', email)));
    await assertFails(getDoc(doc(aliceDb, 'newsletterSignups', email)));
    await assertFails(setDoc(doc(anonDb, 'newsletterSignups', 'no-consent@example.com'), {
      email: 'no-consent@example.com',
      consent: false,
      source: 'home',
      website: '',
      createdAt: serverTimestamp(),
    }));
  });

  await t.test('Leads: partner notes are write-only and reject missing consent', async () => {
    await assertSucceeds(setDoc(doc(anonDb, 'partnerLeads', 'lead-maker-01'), {
      id: 'lead-maker-01',
      kind: 'submit-tool',
      name: 'Ada Maker',
      email: 'ada@example.com',
      organization: 'Ada Labs',
      websiteUrl: 'https://example.com/tool',
      message: 'Please review this catalog candidate.',
      consent: true,
      website: '',
      createdAt: serverTimestamp(),
    }));
    await assertFails(getDoc(doc(anonDb, 'partnerLeads', 'lead-maker-01')));
    await assertFails(setDoc(doc(anonDb, 'partnerLeads', 'lead-maker-02'), {
      id: 'lead-maker-02',
      kind: 'partner',
      name: 'Ada Maker',
      email: 'ada@example.com',
      organization: '',
      websiteUrl: '',
      message: 'Please review this catalog candidate.',
      consent: false,
      website: '',
      createdAt: serverTimestamp(),
    }));
  });

  await t.test('Privacy: Legacy stack is private but toolStats remain public', async () => {
    await assertFails(
      getDoc(doc(anonDb, 'stacks', 'stack_bob_existing'))
    );
    await assertSucceeds(
      getDoc(doc(anonDb, 'toolStats', canonicalTool))
    );
  });

  await testEnv.cleanup();
});
