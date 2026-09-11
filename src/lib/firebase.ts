import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDY-YwgbSQag9oJoQgH_eqkDDrbe4g3K_g",
  authDomain: "medpulse-9d9a1.firebaseapp.com",
  projectId: "medpulse-9d9a1",
  storageBucket: "medpulse-9d9a1.firebasestorage.app",
  messagingSenderId: "636609500416",
  appId: "1:636609500416:web:f89a6a14011f025eae8fe5",
  measurementId: "G-749YT6YPMC",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);

export const FIRESTORE_ENABLED = true;

let _db: ReturnType<typeof getFirestore> | null = null;
export function getDb() {
  if (!FIRESTORE_ENABLED) return null;
  if (!_db) {
    try {
      _db = getFirestore(app);
    } catch {
      return null;
    }
  }
  return _db;
}
