"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { firebaseAuth } from '@/lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';

export default function ProposalPage() {
  const params = useParams<{ jobId: string }>();
  const sp = useSearchParams();
  const job = useMemo(() => ({
    id: params.jobId,
    title: sp.get('title') || 'Job',
    description: sp.get('description') || '',
    platform: (sp.get('platform') as any) || 'unknown',
    url: sp.get('url') || '',
  }), [params.jobId, sp]);

  const [user, setUser] = useState<any>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => setUser(u));
    return () => unsub();
  }, []);

  const generate = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid, job }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setDraft(data.proposal || '');
      setSaved(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Generate Proposal</h1>
      <div className="p-3 border rounded">
        <p className="font-medium">{job.title}</p>
        <a className="text-blue-600 underline text-sm" href={job.url} target="_blank" rel="noreferrer">View Job</a>
        <p className="text-sm text-gray-600 mt-2">{job.description?.slice(0, 400)}</p>
      </div>
      <div className="flex gap-2">
        <button onClick={generate} disabled={loading || !user} className="px-4 py-2 bg-black text-white rounded">{loading ? 'Generating…' : 'Generate Proposal'}</button>
        {saved && <span className="text-green-600 text-sm">Saved</span>}
      </div>
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Proposal draft" className="w-full h-80 border rounded p-3" />
      <div className="text-sm text-gray-600">Copy and paste this proposal to the platform or proceed to track it.</div>
    </div>
  );
}