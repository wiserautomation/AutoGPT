import 'server-only';
import admin from 'firebase-admin';
import { getEnv } from './env';

let initialized = false;

export function getFirebaseAdmin() {
  if (!initialized && !admin.apps.length) {
    const env = getEnv();
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: env.FIREBASE_ADMIN_PRIVATE_KEY,
      }),
    });
    initialized = true;
  }
  const firestore = admin.firestore();
  const auth = admin.auth();
  return { admin, firestore, auth };
}