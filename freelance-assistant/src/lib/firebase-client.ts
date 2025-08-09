import { getEnv } from './env';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

let clientApp: FirebaseApp | null = null;
let clientAuth: Auth | null = null;
let clientFirestore: Firestore | null = null;

export function getFirebaseClientApp(): FirebaseApp {
  if (clientApp) return clientApp;
  const env = getEnv();
  const firebaseConfig = {
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  clientApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return clientApp;
}

export function getFirebaseClientServices() {
  const app = getFirebaseClientApp();
  if (!clientAuth) clientAuth = getAuth(app);
  if (!clientFirestore) clientFirestore = getFirestore(app);
  return { app, auth: clientAuth, firestore: clientFirestore };
}