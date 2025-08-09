import axios from 'axios';
import * as cheerio from 'cheerio';

export type ScrapedJob = {
  id: string;
  title: string;
  description: string;
  budget?: string;
  client?: string;
  postedAt?: string;
  url: string;
  source: 'upwork' | 'freelancer' | 'unknown';
};

export async function scrapeJobsFromUrl(url: string): Promise<ScrapedJob[]> {
  const response = await axios.get<string>(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (JobAssistantBot)'
    },
  });
  const html = response.data;
  const $ = cheerio.load(html);

  const jobs: ScrapedJob[] = [];

  // Very generic fallback; platform-specific selectors should be added later
  $('a, article, li').each((_, el) => {
    const text = $(el).text().trim();
    if (!text) return;
    const title = $(el).find('h3,h2').first().text().trim() || text.split('\n')[0]?.slice(0, 120);
    if (!title) return;

    const description = $(el).find('p').first().text().trim() || text.slice(0, 400);
    const href = $(el).attr('href') || $(el).find('a').attr('href');
    let absoluteUrl = url;
    if (href && href.startsWith('http')) absoluteUrl = href;

    const domain = new URL(url).hostname;
    const source: ScrapedJob['source'] = domain.includes('upwork') ? 'upwork' : domain.includes('freelancer') ? 'freelancer' : 'unknown';

    jobs.push({
      id: `${source}-${Math.random().toString(36).slice(2)}`,
      title,
      description,
      url: absoluteUrl,
      source,
    });
  });

  // Deduplicate by title + url heuristics
  const seen = new Set<string>();
  const unique = jobs.filter((j) => {
    const key = `${j.title}-${j.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique.slice(0, 50);
}