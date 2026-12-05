import type { FirebaseOptions } from 'firebase/app';
import productionConfig from './firebase-applet-config.json';

const CANONICAL_PRODUCTION_HOST = 'jenga-forge.vercel.app';

export const EMULATOR_PROJECT_ID = 'demo-jengaforge';
export const EMULATOR_HOST = '127.0.0.1';
export const AUTH_EMULATOR_PORT = 9099;
export const FIRESTORE_EMULATOR_PORT = 8085;

type WebConfig = FirebaseOptions & { firestoreDatabaseId?: string };
type FirebaseTarget =
  | { kind: 'production' | 'preview' | 'emulator'; config: WebConfig }
  | { kind: 'disabled' };

type Environment = {
  dev?: boolean;
  hostname?: string;
  vercelEnv?: string;
  vercelTarget?: string;
  previewConfig?: string;
};

function readPreviewConfig(raw?: string): WebConfig | null {
  if (!raw) return null;
  try {
    const candidate = JSON.parse(raw);
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
    const { apiKey, authDomain, projectId, messagingSenderId, appId } = candidate;
    if (typeof projectId !== 'string' || !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)
      || projectId === productionConfig.projectId || projectId.startsWith('demo-')
      || authDomain !== `${projectId}.firebaseapp.com`
      || typeof apiKey !== 'string' || !/^AIza[\w-]{35}$/.test(apiKey) || apiKey === productionConfig.apiKey
      || typeof messagingSenderId !== 'string' || !/^\d+$/.test(messagingSenderId)
      || messagingSenderId === productionConfig.messagingSenderId
      || typeof appId !== 'string' || !/^1:\d+:web:[0-9a-f]+$/.test(appId)
      || !appId.startsWith(`1:${messagingSenderId}:web:`)) return null;

    // Only pass the fields needed by Auth and the default Firestore database.
    return { apiKey, authDomain, projectId, messagingSenderId, appId };
  } catch {
    return null;
  }
}

export function resolveFirebaseEnvironment(env: Environment): FirebaseTarget {
  const isMarkedProduction = env.vercelEnv === 'production' && (!env.vercelTarget || env.vercelTarget === 'production');
  const isUnmarkedCanonicalProduction = env.dev === false && !env.vercelEnv && !env.vercelTarget
    && env.hostname === CANONICAL_PRODUCTION_HOST;
  if (isMarkedProduction || isUnmarkedCanonicalProduction) {
    return { kind: 'production', config: productionConfig };
  }
  if (env.vercelEnv === 'preview' && env.vercelTarget !== 'production') {
    const config = readPreviewConfig(env.previewConfig);
    if (config) return { kind: 'preview', config };
  }
  if (env.dev && (!env.vercelEnv || env.vercelEnv === 'development')
      && (!env.vercelTarget || env.vercelTarget === 'development')
      && (env.hostname === 'localhost' || env.hostname === EMULATOR_HOST)) {
    return {
      kind: 'emulator',
      config: { projectId: EMULATOR_PROJECT_ID, apiKey: 'demo-emulator-key', authDomain: 'localhost' },
    };
  }
  return { kind: 'disabled' };
}
