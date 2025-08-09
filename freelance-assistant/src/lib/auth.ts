import { getFirebaseAdmin } from './firebase-admin';

export async function verifyAuthToken(authorizationHeader?: string) {
  if (!authorizationHeader) return null;
  const [scheme, token] = authorizationHeader.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    const { auth } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    return decoded;
  } catch {
    return null;
  }
}