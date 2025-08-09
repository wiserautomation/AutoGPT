"use client";
import { useEffect, useState } from 'react';
import { firebaseAuth, googleProvider } from '@/lib/firebaseClient';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignInPage() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => setUser(u));
    return () => unsub();
  }, []);

  const signIn = async () => {
    await signInWithPopup(firebaseAuth(), googleProvider);
    router.push('/dashboard');
  };

  const doSignOut = async () => {
    await signOut(firebaseAuth());
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        {user ? (
          <div className="space-y-4">
            <p className="text-sm">Signed in as {user.email}</p>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-gray-200 rounded" onClick={() => router.push('/dashboard')}>Go to Dashboard</button>
              <button className="px-4 py-2 bg-gray-100 rounded" onClick={doSignOut}>Sign out</button>
            </div>
            <div className="pt-4 space-y-2">
              <p className="text-sm">Link freelance accounts:</p>
              <div className="flex gap-3">
                <Link href="/api/auth/upwork" className="px-3 py-2 bg-emerald-600 text-white rounded">Link Upwork</Link>
                <Link href="/api/auth/freelancer" className="px-3 py-2 bg-sky-600 text-white rounded">Link Freelancer</Link>
              </div>
            </div>
          </div>
        ) : (
          <button className="px-4 py-2 bg-black text-white rounded" onClick={signIn}>Continue with Google</button>
        )}
      </div>
    </div>
  );
}