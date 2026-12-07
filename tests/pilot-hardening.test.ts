import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { authFailureMessage, firestoreFailureMessage, handleFirestoreError, OperationType } from '../services/firebaseErrors';

test('Firebase failures present fixed messages instead of raw errors or account details', () => {
  const err = Object.assign(new Error('user@example.invalid; document reference'), {
    code: 'permission-denied',
  });
  assert.equal(firestoreFailureMessage(err, OperationType.GET), 'You don’t have access to do that.');
  assert.throws(() => handleFirestoreError(err, OperationType.GET), { message: 'You don’t have access to do that.' });
  assert.doesNotMatch(authFailureMessage(err), /user@example|document reference/);
});

test('the static app CSP allows the exact structured data without enabling inline scripts generally', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }: {key: string; value: string}) => [key, value]));
  const markup = readFileSync('index.html', 'utf8');
  const jsonLd = markup.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)?.[1];
  assert.ok(jsonLd);
  const hash = createHash('sha256').update(jsonLd).digest('base64');
  const scriptDirective = String(headers['Content-Security-Policy']).split('; ').find(x => x.startsWith('script-src '));
  assert.ok(scriptDirective?.includes(`'sha256-${hash}'`));
  assert.doesNotMatch(scriptDirective!, /unsafe-inline|unsafe-eval/);
  assert.match(headers['Content-Security-Policy'], /object-src 'none'/);
  assert.equal(headers['X-Frame-Options'], 'SAMEORIGIN');
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin-allow-popups');
});
