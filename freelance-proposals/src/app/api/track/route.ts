import { NextRequest } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  if (!userId) return new Response(JSON.stringify({ error: 'Missing userId' }), { status: 400 });

  const snap = await getAdminDb().collection('proposals').where('userId', '==', userId).orderBy('createdAt', 'desc').limit(100).get();
  const proposals = snap.docs.map((d) => d.data());
  return new Response(JSON.stringify({ proposals }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body || {};
    if (!id || !status) return new Response(JSON.stringify({ error: 'Missing id or status' }), { status: 400 });
    await getAdminDb().collection('proposals').doc(id).set({ status, updatedAt: Date.now() }, { merge: true });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || 'Failed' }), { status: 400 });
  }
}