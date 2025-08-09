import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { scrapeJobsFromUrl } from '@/lib/scraper';

const BodySchema = z.object({ url: z.string().url() });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error.flatten() }, { status: 400 });
    }

    const jobs = await scrapeJobsFromUrl(parsed.data.url);
    return NextResponse.json({ jobs });
  } catch (error: unknown) {
    console.error('Scrape error', error);
    return NextResponse.json({ error: 'Failed to scrape jobs' }, { status: 500 });
  }
}