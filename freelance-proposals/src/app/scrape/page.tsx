"use client";
import { useEffect, useState } from 'react';
import { firebaseAuth } from '@/lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';

export default function ScrapePage() {
  const [user, setUser] = useState<any>(null);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => setUser(u));
    return () => unsub();
  }, []);

  const scrape = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid, searchUrl: url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setJobs(data.jobs);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-6">
        <p>Please sign in.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Scrape Jobs</h1>
      <div className="flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste Upwork/Freelancer search URL" className="flex-1 border rounded px-3 py-2" />
        <button onClick={scrape} disabled={loading || !url} className="px-4 py-2 bg-black text-white rounded">{loading ? 'Scraping…' : 'Scrape'}</button>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="grid gap-3">
        {jobs.map((j) => (
          <div key={j.id} className="p-3 border rounded">
            <div className="flex justify-between items-center">
              <div>
                <a className="text-blue-600 underline" href={j.url} target="_blank" rel="noreferrer">{j.title}</a>
                <p className="text-xs text-gray-500">{j.platform} {j.budget ? `• ${j.budget}` : ''}</p>
              </div>
              <a href={`/proposals/${encodeURIComponent(j.id)}?title=${encodeURIComponent(j.title)}&url=${encodeURIComponent(j.url)}&platform=${encodeURIComponent(j.platform)}&description=${encodeURIComponent(j.description || '')}`} className="px-3 py-2 bg-emerald-600 text-white rounded">Generate Proposal</a>
            </div>
            <p className="text-sm line-clamp-3 mt-2">{j.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}