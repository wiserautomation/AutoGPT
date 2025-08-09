import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getOpenAIClient } from '@/lib/openai';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { v4 as uuidv4 } from 'uuid';

const BodySchema = z.object({
  userId: z.string(),
  job: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    budget: z.string().optional(),
    platform: z.enum(['upwork', 'freelancer', 'unknown']).optional(),
    url: z.string().url().optional(),
  }),
  profile: z.object({
    freelancerType: z.string().optional(),
    experienceSummary: z.string().optional(),
    hourlyRate: z.string().optional(),
  }).optional(),
  template: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, job, profile, template } = BodySchema.parse(body);

    const openai = getOpenAIClient();
    const system = 'You are a helpful assistant that writes concise, professional freelance proposals.';

    const prompt = template ?? `Write a professional proposal to apply for the job titled "${job.title}".
Job description:
${job.description}

Include:
- Personalized greeting
- Relevant experience tailored to the job
- Clear deliverables and timeline
- Proposed rate${profile?.hourlyRate ? ` (use ${profile.hourlyRate}/hr if appropriate)` : ''}
- Friendly closing statement
- Keep under 250-300 words.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    });

    const text = completion.choices[0]?.message?.content?.trim() || '';

    const proposalId = uuidv4();
    const doc = {
      id: proposalId,
      userId,
      job,
      proposal: text,
      status: 'draft',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await getAdminDb().collection('proposals').doc(proposalId).set(doc);

    return new Response(JSON.stringify(doc), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message || 'Failed to generate proposal' }), { status: 400 });
  }
}