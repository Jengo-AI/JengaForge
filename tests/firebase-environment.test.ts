import assert from 'node:assert/strict';
import test from 'node:test';
import productionConfig from '../firebase-applet-config.json';
import { EMULATOR_PROJECT_ID, resolveFirebaseEnvironment as resolve } from '../firebaseEnvironment';

const staging = {
  apiKey: 'AIza' + 'A'.repeat(35),
  projectId: 'jengaforge-staging',
  authDomain: 'jengaforge-staging.firebaseapp.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abcdef',
};

const preview = (config?: unknown) => resolve({
  vercelEnv: 'preview',
  previewConfig: typeof config === 'string' ? config : JSON.stringify(config),
});

test('a production build preserves the existing Firebase project and ignores staging configuration', () => {
  assert.deepEqual(resolve({
    vercelEnv: 'production', vercelTarget: 'production', previewConfig: JSON.stringify(staging),
  }), { kind: 'production', config: productionConfig });
});

test('only the exact canonical production host may use the unmarked release fallback', () => {
  assert.equal(resolve({ dev: false, hostname: 'jenga-forge.vercel.app' }).kind, 'production');
  for (const hostname of ['localhost', 'jenga-forge-git-stage.vercel.app', 'jenga-forge.vercel.app.example.org']) {
    assert.deepEqual(resolve({ dev: false, hostname }), { kind: 'disabled' });
  }
  assert.deepEqual(resolve({ vercelEnv: 'preview', dev: false, hostname: 'jenga-forge.vercel.app' }), { kind: 'disabled' });
});

test('preview connects only to complete, internally consistent, non-production metadata', () => {
  assert.deepEqual(preview({ ...staging, firestoreDatabaseId: 'ignored', storageBucket: 'ignored' }),
    { kind: 'preview', config: staging });
  assert.deepEqual(resolve({
    vercelEnv: 'preview', vercelTarget: 'staging', previewConfig: JSON.stringify(staging),
  }), { kind: 'preview', config: staging });
  for (const config of [
    undefined, '', '{', null, [], {},
    productionConfig,
    { ...staging, projectId: productionConfig.projectId },
    { ...staging, apiKey: productionConfig.apiKey },
    { ...staging, authDomain: productionConfig.authDomain },
    { ...staging, authDomain: 'jengaforge-staging.firebaseapp.com.example.org' },
    { ...staging, appId: productionConfig.appId },
    { ...staging, messagingSenderId: productionConfig.messagingSenderId, appId: productionConfig.appId },
    { ...staging, appId: '1:123456789:android:abcdef' },
    { ...staging, apiKey: 'not-a-firebase-key' },
  ]) {
    assert.deepEqual(preview(config), { kind: 'disabled' });
  }
});

test('conflicting deployment markers cannot activate production or staging', () => {
  const previewConfig = JSON.stringify(staging);
  assert.deepEqual(resolve({ vercelEnv: 'production', vercelTarget: 'staging', previewConfig }), { kind: 'disabled' });
  assert.deepEqual(resolve({ vercelEnv: 'preview', vercelTarget: 'production', previewConfig }), { kind: 'disabled' });
});

test('only loopback dev servers opt into the demo emulators', () => {
  for (const hostname of ['localhost', '127.0.0.1']) {
    const target = resolve({ dev: true, hostname });
    assert.equal(target.kind, 'emulator');
    assert.ok('config' in target && target.config.projectId === EMULATOR_PROJECT_ID);
  }
  assert.deepEqual(resolve({ dev: true, hostname: '192.168.1.12' }), { kind: 'disabled' });
  assert.deepEqual(resolve({ dev: true, hostname: 'localhost', vercelEnv: 'preview' }), { kind: 'disabled' });
});
