import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirebaseAdmin } from '@/lib/firebase-admin';
import { verifyAuthToken } from '@/lib/auth';
import type { firestore as AdminFirestore } from 'firebase-admin';

const BodySchema = z.object({
  id: z.string().min(1),
  status: z.enum(['draft','sent','pending','accepted','rejected']).optional(),
  followUpAt: z.string().datetime().nullable().optional(),
});

type ProposalUpdate = {
  updatedAt: string;
  status?: 'draft' | 'sent' | 'pending' | 'accepted' | 'rejected';
  followUpAt?: string | null;
};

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
  const ref = firestore.collection('proposals').doc(parsed.data.id);
  const doc = await ref.get();
  if (!doc.exists || doc.data()?.uid !== decoded.uid) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const update: ProposalUpdate = { updatedAt: new Date().toISOString() };
  if (parsed.data.status) update.status = parsed.data.status;
  if ('followUpAt' in parsed.data) update.followUpAt = parsed.data.followUpAt ?? null;

  await ref.update(update as AdminFirestore.UpdateData<AdminFirestore.DocumentData>);
  return NextResponse.json({ ok: true });
}