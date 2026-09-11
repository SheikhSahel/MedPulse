import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Everything is lazy — no Firebase code runs at module level / build time.
// This prevents "auth/invalid-api-key" errors during `next build`.

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;

function getApp(): FirebaseApp | null {
  if (_app) return _app;
  if (typeof window === "undefined" && !process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    return null; // Build time — don't initialize
  }
  try {
    const config = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
    };
    if (!config.apiKey) return null;
    _app = getApps().length === 0 ? initializeApp(config) : getApps()[0];
    return _app;
  } catch {
    return null;
  }
}

export function getAuthInstance(): Auth | null {
  if (_auth) return _auth;
  const app = getApp();
  if (!app) return null;
  try {
    _auth = getAuth(app);
    return _auth;
  } catch {
    return null;
  }
}

export { getAuthInstance as auth };

export function isFirebaseReady(): boolean {
  return getApp() !== null;
}

export const FIRESTORE_ENABLED = true;

export function getDb(): Firestore | null {
  if (!FIRESTORE_ENABLED) return null;
  if (_db) return _db;
  const app = getApp();
  if (!app) return null;
  try {
    _db = getFirestore(app);
    return _db;
  } catch {
    return null;
  }
}
