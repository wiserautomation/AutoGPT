import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirebaseAdmin } from '@/lib/firebase-admin';
import { verifyAuthToken } from '@/lib/auth';

const BodySchema = z.object({
  jobTitle: z.string().min(1),
  jobUrl: z.string().url().optional(),
  source: z.string().optional(),
  proposal: z.string().min(1),
  status: z.enum(['draft','sent','pending','accepted','rejected']).default('draft').optional(),
  followUpAt: z.string().datetime().optional(),
});

export async function POST(req: NextRequest) {
  const authz = req.headers.get('authorization') || undefined;
  const decoded = await verifyAuthToken(authz);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload', details: parsed.error.flatten() }, { status: 400 });
  }

  const { firestore } = getFirebaseAdmin();
  const now = new Date();
  const doc = {
    uid: decoded.uid,
    jobTitle: parsed.data.jobTitle,
    jobUrl: parsed.data.jobUrl || null,
    source: parsed.data.source || null,
    proposal: parsed.data.proposal,
    status: parsed.data.status || 'draft',
    followUpAt: parsed.data.followUpAt || null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  const ref = await firestore.collection('proposals').add(doc);
  return NextResponse.json({ id: ref.id, ...doc });
}