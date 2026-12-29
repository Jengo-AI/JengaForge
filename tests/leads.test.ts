import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isHoneypotClear,
  isLeadEmail,
  isNewsletterSource,
  isPartnerKind,
  normalizeLeadEmail,
  sanitizeLeadText,
} from '../services/leadValidation';
import { parseBrowserStackDrafts } from '../services/browserStackDrafts';

test('lead email validation accepts ordinary addresses and rejects unsafe ids', () => {
  assert.equal(normalizeLeadEmail('  Creator@Example.COM '), 'creator@example.com');
  assert.equal(isLeadEmail('creator@example.com'), true);
  assert.equal(isLeadEmail('not-an-email'), false);
  assert.equal(isLeadEmail('bad/slash@example.com'), false);
});

test('newsletter and partner enums stay closed', () => {
  assert.equal(isNewsletterSource('home'), true);
  assert.equal(isNewsletterSource('ads'), false);
  assert.equal(isPartnerKind('partner'), true);
  assert.equal(isPartnerKind('sponsor'), false);
  assert.equal(isHoneypotClear(''), true);
  assert.equal(isHoneypotClear('https://spam.example'), false);
  assert.equal(sanitizeLeadText('  Ada   Lovelace  ', 80), 'Ada Lovelace');
});

test('browser stack drafts parse only named stacks and never throw', () => {
  assert.deepEqual(parseBrowserStackDrafts(null), []);
  assert.deepEqual(parseBrowserStackDrafts('not-json'), []);
  assert.deepEqual(
    parseBrowserStackDrafts(JSON.stringify([
      { name: 'Studio', toolIds: ['claude-5-5-sonnet', 12] },
      { name: '', tools: ['gpt-6-astra'] },
      { tools: ['no-name'] },
    ])),
    [{ name: 'Studio', toolIds: ['claude-5-5-sonnet'] }],
  );
});
