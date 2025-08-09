import { ApifyClient } from 'apify-client';

export type ScrapedJob = {
  id: string;
  title: string;
  description: string;
  budget?: string;
  clientName?: string;
  url: string;
  platform: 'upwork' | 'freelancer' | 'unknown';
  postedAt?: string;
};

export async function scrapeJobsFromUrl(searchUrl: string): Promise<ScrapedJob[]> {
  if (!process.env.APIFY_TOKEN) {
    return [];
  }
  const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

  const input = {
    startUrls: [{ url: searchUrl }],
    maxDepth: 1,
    maxConcurrency: 2,
    linkSelector: 'a',
    pageFunction: `async function pageFunction(context) {
      const { request, $, log } = context;
      const text = $('body').text();
      return { url: request.url, text };
    }`,
  } as Record<string, unknown>;

  const run = await client.actor('apify/website-content-crawler').call(input);
  const datasetClient = client.dataset(run.defaultDatasetId as string);
  const { items } = await datasetClient.listItems();

  const jobs: ScrapedJob[] = (items as Array<Record<string, unknown>>)
    .map((it: Record<string, unknown>, idx: number) => {
      const url = String(it.url || '');
      const title = url.split('/').slice(-1)[0]?.replace(/[-_]/g, ' ') || 'Job';
      const description = String(it.text || '').slice(0, 2000);
      return {
        id: `${idx}-${Buffer.from(url).toString('base64').slice(0, 8)}`,
        title,
        description,
        budget: undefined,
        clientName: undefined,
        url,
        platform: searchUrl.includes('upwork.com') ? 'upwork' : searchUrl.includes('freelancer.com') ? 'freelancer' : 'unknown',
        postedAt: undefined,
      } as ScrapedJob;
    })
    .slice(0, 25);

  return jobs;
}