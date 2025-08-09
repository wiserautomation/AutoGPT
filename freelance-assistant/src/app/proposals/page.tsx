"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { ProposalItem } from '@/lib/types';

async function fetchIdToken(): Promise<string | null> {
  const { getFirebaseClientServices } = await import('@/lib/firebase-client');
  const { auth } = getFirebaseClientServices();
  const user = auth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
}

export default function ProposalsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!user) return;
      setLoading(true);
      try {
        const token = await fetchIdToken();
        const res = await fetch('/api/proposals/list', { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed to load');
        setItems(data.proposals || []);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Failed to load';
        setError(message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  async function updateProposal(id: string, updates: Partial<Pick<ProposalItem, 'status' | 'followUpAt'>>) {
    try {
      const token = await fetchIdToken();
      const res = await fetch('/api/proposals/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id, ...updates }),
      });
      if (!res.ok) throw new Error('Failed to update');
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...updates } as ProposalItem : it)));
    } catch {
      // ignore
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Proposals</h1>
      {!user && <p className="text-sm text-gray-600">Please log in to view your proposals.</p>}
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <ul className="space-y-3">
        {items.map((p) => (
          <li key={p.id} className="border rounded p-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium">{p.jobTitle}</h3>
                {p.jobUrl && (
                  <a className="text-blue-600 text-sm underline" href={p.jobUrl} target="_blank">View job</a>
                )}
                <p className="mt-2 text-sm whitespace-pre-wrap">{p.proposal}</p>
              </div>
              <div className="w-56 space-y-2">
                <div className="text-sm">
                  <span className="text-gray-500">Status: </span>
                  <select className="border rounded px-2 py-1"
                    value={p.status}
                    onChange={(e) => updateProposal(p.id, { status: e.target.value as ProposalItem['status'] })}
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Follow up: </span>
                  <input
                    type="datetime-local"
                    className="border rounded px-2 py-1 w-full"
                    value={p.followUpAt ? p.followUpAt.slice(0,16) : ''}
                    onChange={(e) => updateProposal(p.id, { followUpAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}