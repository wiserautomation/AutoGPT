"use client";
import { useEffect, useState } from 'react';
import { firebaseAuth } from '@/lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';

export default function TrackPage() {
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/track?userId=${encodeURIComponent(user.uid)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed');
        setItems(data.proposals || []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  if (!user) return <div className="p-6">Please sign in.</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Proposals Tracker</h1>
      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="grid gap-3">
        {items.map((p) => (
          <div key={p.id} className="p-3 border rounded">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">{p.job?.title}</p>
                {p.job?.url && (
                  <a href={p.job.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm underline">View job</a>
                )}
                <p className="text-xs text-gray-500">Status: {p.status}</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(p.id, 'sent')}>Mark Sent</button>
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(p.id, 'follow-up')}>Follow-up</button>
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(p.id, 'accepted')}>Accepted</button>
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(p.id, 'rejected')}>Rejected</button>
              </div>
            </div>
            <pre className="mt-2 whitespace-pre-wrap text-sm bg-gray-50 p-2 rounded">{p.proposal}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}