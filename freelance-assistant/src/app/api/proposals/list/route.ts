import { NextRequest, NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase-admin';
import { verifyAuthToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const authz = req.headers.get('authorization') || undefined;
  const decoded = await verifyAuthToken(authz);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { firestore } = getFirebaseAdmin();
  const snap = await firestore
    .collection('proposals')
    .where('uid', '==', decoded.uid)
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ proposals: items });
}