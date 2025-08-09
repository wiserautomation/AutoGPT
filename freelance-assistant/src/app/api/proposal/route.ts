import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateProposal } from '@/lib/openai';

const BodySchema = z.object({
  freelancerType: z.string().min(1),
  jobTitle: z.string().min(1),
  jobDescription: z.string().min(1),
  budget: z.string().optional(),
  freelancerProfileSummary: z.string().optional(),
  preferredRate: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error.flatten() }, { status: 400 });
    }

    const text = await generateProposal(parsed.data);
    return NextResponse.json({ proposal: text });
  } catch (error: unknown) {
    console.error('Proposal error', error);
    return NextResponse.json({ error: 'Failed to generate proposal' }, { status: 500 });
  }
}