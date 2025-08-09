"use client";

import { FormEvent, useEffect, useState } from 'react';
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      const { getEnv } = await import('@/lib/env');
      const env = getEnv();
      setIsReady(env.isConfigured);
    })();
  }, []);

  async function handleEmailSignUp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const { getFirebaseClientServices } = await import('@/lib/firebase-client');
      const { auth } = getFirebaseClientServices();
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Sign up failed';
      setError(message);
    }
  }

  async function handleEmailSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const { getFirebaseClientServices } = await import('@/lib/firebase-client');
      const { auth } = getFirebaseClientServices();
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Sign in failed';
      setError(message);
    }
  }

  async function handleGoogle() {
    const { getFirebaseClientServices } = await import('@/lib/firebase-client');
    const { auth } = getFirebaseClientServices();
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }

  if (!isReady) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p className="text-sm text-gray-600">App not configured. Add environment variables to enable authentication.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Login / Sign up</h1>
      <button className="w-full border rounded py-2" onClick={handleGoogle}>Continue with Google</button>
      <div className="h-px bg-gray-200" />
      <form className="space-y-3" onSubmit={handleEmailSignIn}>
        <input className="w-full border rounded px-3 py-2" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex gap-2">
          <button className="flex-1 bg-blue-600 text-white rounded py-2" type="submit">Sign in</button>
          <button className="flex-1 border rounded py-2" onClick={handleEmailSignUp} type="button">Sign up</button>
        </div>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}