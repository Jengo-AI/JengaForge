/// <reference types="vite/client" />
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  AUTH_EMULATOR_PORT, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT, resolveFirebaseEnvironment,
} from './firebaseEnvironment';

declare const __JF_VERCEL_ENV__: string;
declare const __JF_VERCEL_TARGET_ENV__: string;

const target = resolveFirebaseEnvironment({
  dev: import.meta.env?.DEV,
  hostname: typeof window !== 'undefined' ? window.location.hostname : undefined,
  vercelEnv: typeof __JF_VERCEL_ENV__ !== 'undefined' ? __JF_VERCEL_ENV__ : undefined,
  vercelTarget: typeof __JF_VERCEL_TARGET_ENV__ !== 'undefined' ? __JF_VERCEL_TARGET_ENV__ : undefined,
  previewConfig: import.meta.env?.VITE_FIREBASE_PREVIEW_CONFIG,
});

function initializeFirebaseClient() {
  if (target.kind === 'disabled') return null;

  const { config } = target;
  const app = initializeApp(config);

  const recaptchaKey = import.meta.env?.VITE_RECAPTCHA_SITE_KEY;
  if (target.kind !== 'emulator' && recaptchaKey && typeof window !== 'undefined') {
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      console.warn('[firebase] Optional App Check initialization failed.');
    }
  }

  const auth = getAuth(app);
  const db = config.firestoreDatabaseId && config.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, config.firestoreDatabaseId)
    : getFirestore(app);

  if (target.kind === 'emulator') {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`);
    connectFirestoreEmulator(db, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
  }

  return { auth, db, googleProvider: new GoogleAuthProvider() };
}

export const firebaseClient = initializeFirebaseClient();
export const isProductionFirebase = target.kind === 'production';
export const FIREBASE_UNAVAILABLE = 'Sign-in and saved data are unavailable on this deployment.';
