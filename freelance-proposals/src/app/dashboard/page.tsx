"use client";
import { useEffect, useState } from 'react';
import { firebaseAuth } from '@/lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';
import Link from 'next/link';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => setUser(u));
    return () => unsub();
  }, []);

  if (!user) {
    return (
      <div className="p-6">
        <p>Please <Link className="text-blue-600 underline" href="/signin">sign in</Link>.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 border rounded space-y-2">
          <h2 className="font-medium">Jobs</h2>
          <p className="text-sm text-gray-600">Scrape and review job listings.</p>
          <Link className="text-blue-600 underline" href="/scrape">Go to Scraper</Link>
        </div>
        <div className="p-4 border rounded space-y-2">
          <h2 className="font-medium">Proposals</h2>
          <p className="text-sm text-gray-600">Generate and edit proposals.</p>
          <Link className="text-blue-600 underline" href="/track">View Proposals</Link>
        </div>
        <div className="p-4 border rounded space-y-2">
          <h2 className="font-medium">Follow-ups</h2>
          <p className="text-sm text-gray-600">Set reminders and track responses.</p>
          <Link className="text-blue-600 underline" href="/track">Open Tracker</Link>
        </div>
      </div>
    </div>
  );
}