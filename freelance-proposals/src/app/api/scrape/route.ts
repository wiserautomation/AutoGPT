import { NextRequest } from 'next/server';
import { z } from 'zod';
import { scrapeJobsFromUrl } from '@/lib/scrape';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { v4 as uuidv4 } from 'uuid';

const BodySchema = z.object({
  userId: z.string(),
  searchUrl: z.string().url(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, searchUrl } = BodySchema.parse(body);

    const jobs = await scrapeJobsFromUrl(searchUrl);

    const db = getAdminDb();
    const batch = db.batch();
    const collection = db.collection('jobs');
    const batchId = uuidv4();

    jobs.forEach((job) => {
      const docRef = collection.doc(job.id);
      batch.set(docRef, { ...job, userId, batchId, createdAt: Date.now() }, { merge: true });
    });

    await batch.commit();

    return new Response(JSON.stringify({ batchId, jobs }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message || 'Failed to scrape' }), { status: 400 });
  }
}