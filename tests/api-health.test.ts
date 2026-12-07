import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyApiHealth } from '../services/apiHealth';

test('API health accepts a JSON health response', async () => {
  assert.equal((await verifyApiHealth('/api/health', async () => Response.json({ status: 'ok' }))).ok, true);
});

test('API health does not accept a successful status with unrelated content', async () => {
  for (const response of [
    new Response('<!doctype html><title>JengaForge</title>', { headers: { 'Content-Type': 'text/html' } }),
    Response.json({ status: 'unavailable' }),
    Response.json({ status: 'ok' }, { status: 503 }),
  ]) {
    assert.equal((await verifyApiHealth('/api/health', async () => response)).ok, false);
  }
});
