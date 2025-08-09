"use client";

import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

export default function Nav() {
  const { user, loading } = useAuth();

  async function handleGoogle() {
    const [{ getFirebaseClientServices }, { getEnv }] = await Promise.all([
      import('@/lib/firebase-client'),
      import('@/lib/env'),
    ]);
    const env = getEnv();
    if (!env.isConfigured) return;
    const { auth } = getFirebaseClientServices();
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }

  async function handleLogout() {
    const [{ getFirebaseClientServices }, { getEnv }] = await Promise.all([
      import('@/lib/firebase-client'),
      import('@/lib/env'),
    ]);
    const env = getEnv();
    if (!env.isConfigured) return;
    const { auth } = getFirebaseClientServices();
    await signOut(auth);
  }

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold">Freelance Assistant</Link>
          <Link href="/dashboard" className="text-sm text-gray-700 hover:text-black">Dashboard</Link>
          <Link href="/scrape" className="text-sm text-gray-700 hover:text-black">Scrape</Link>
          <Link href="/proposals" className="text-sm text-gray-700 hover:text-black">Proposals</Link>
          <Link href="/tracking" className="text-sm text-gray-700 hover:text-black">Tracking</Link>
        </div>
        <div>
          {loading ? (
            <span className="text-sm text-gray-500">Loading...</span>
          ) : user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">{user.displayName || user.email}</span>
              <button className="text-sm underline" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <button className="text-sm underline" onClick={handleGoogle}>Login with Google</button>
          )}
        </div>
      </div>
    </nav>
  );
}