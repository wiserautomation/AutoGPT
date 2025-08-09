"use client";

import { useState } from 'react';
import { z } from 'zod';

const UrlSchema = z.string().url();

type Job = {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
};

export default function ScrapePage() {
  const [inputUrl, setInputUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleScrape() {
    setError(null);
    const parsed = UrlSchema.safeParse(inputUrl);
    if (!parsed.success) {
      setError('Please enter a valid URL');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: inputUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to scrape');
      setJobs(data.jobs ?? []);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to scrape';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Job Scraping</h1>
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded px-3 py-2"
          placeholder="Paste Upwork/Freelancer search URL"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
        />
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          onClick={handleScrape}
          disabled={isLoading}
        >
          {isLoading ? 'Scraping...' : 'Scrape'}
        </button>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <ul className="space-y-3">
        {jobs.map((job) => (
          <li key={job.id} className="border rounded p-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium">{job.title}</h3>
                <p className="text-sm text-gray-700 overflow-hidden max-h-20">{job.description}</p>
                <p className="mt-1 text-xs text-gray-500">Source: {job.source}</p>
              </div>
              <a className="text-blue-600 underline" href={`/proposals/new?title=${encodeURIComponent(job.title)}&desc=${encodeURIComponent(job.description)}&url=${encodeURIComponent(job.url)}&source=${encodeURIComponent(job.source)}`}>Generate Proposal</a>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}