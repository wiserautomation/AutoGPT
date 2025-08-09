import { getApps, cert, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

let adminApp: App | undefined;
let firestoreInstance: Firestore | undefined;

export function getAdminApp(): App {
  if (!adminApp) {
    const existing = getApps();
    if (existing.length) {
      adminApp = existing[0]!;
    } else {
      const privateKeyBase64 = process.env.FIREBASE_PRIVATE_KEY_BASE64;
      const privateKey = privateKeyBase64
        ? Buffer.from(privateKeyBase64, 'base64').toString('utf8')
        : undefined;
      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
      });
    }
  }
  return adminApp!;
}

export function getAdminDb(): Firestore {
  if (!firestoreInstance) {
    firestoreInstance = getFirestore(getAdminApp());
  }
  return firestoreInstance;
}