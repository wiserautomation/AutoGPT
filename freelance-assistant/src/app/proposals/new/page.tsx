"use client";

import { useEffect, useState } from 'react';

function useQueryParam(name: string) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setValue(params.get(name));
  }, [name]);
  return value;
}

export default function NewProposalPage() {
  const title = useQueryParam('title') ?? '';
  const desc = useQueryParam('desc') ?? '';

  const [freelancerType, setFreelancerType] = useState('Software Developer');
  const [profileSummary, setProfileSummary] = useState('');
  const [preferredRate, setPreferredRate] = useState('');
  const [budget, setBudget] = useState('');

  const [proposal, setProposal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freelancerType,
          jobTitle: title,
          jobDescription: desc,
          budget,
          freelancerProfileSummary: profileSummary,
          preferredRate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to generate');
      setProposal(data.proposal || '');
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to generate';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Generate Proposal</h1>
      <div className="space-y-2">
        <div>
          <label className="block text-sm font-medium">Job Title</label>
          <input className="w-full border rounded px-3 py-2" value={title} readOnly />
        </div>
        <div>
          <label className="block text-sm font-medium">Job Description</label>
          <textarea className="w-full border rounded px-3 py-2 h-40" value={desc} readOnly />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Freelancer Type</label>
          <input className="w-full border rounded px-3 py-2" value={freelancerType} onChange={(e) => setFreelancerType(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Budget (optional)</label>
          <input className="w-full border rounded px-3 py-2" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Preferred Rate (optional)</label>
          <input className="w-full border rounded px-3 py-2" value={preferredRate} onChange={(e) => setPreferredRate(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Profile Summary (optional)</label>
          <textarea className="w-full border rounded px-3 py-2 h-28" value={profileSummary} onChange={(e) => setProfileSummary(e.target.value)} />
        </div>
      </div>

      <button
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        onClick={handleGenerate}
        disabled={isLoading}
      >
        {isLoading ? 'Generating...' : 'Generate Proposal'}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div>
        <label className="block text-sm font-medium">Proposal</label>
        <textarea className="w-full border rounded px-3 py-2 h-64" value={proposal} onChange={(e) => setProposal(e.target.value)} placeholder="Generated proposal will appear here" />
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 border rounded" onClick={() => navigator.clipboard.writeText(proposal)} disabled={!proposal}>Copy Proposal</button>
        <a className="px-4 py-2 border rounded" href="/proposals">Save Draft (coming soon)</a>
      </div>
    </main>
  );
}