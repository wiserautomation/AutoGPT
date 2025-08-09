import OpenAI from 'openai';
import { getEnv } from './env';

let cachedClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (cachedClient) return cachedClient;
  const env = getEnv();
  cachedClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return cachedClient;
}

export async function generateProposal(params: {
  freelancerType: string;
  jobTitle: string;
  jobDescription: string;
  budget?: string;
  freelancerProfileSummary?: string;
  preferredRate?: string;
}) {
  const client = getOpenAIClient();
  const prompt = `Write a concise, professional proposal.\n\nJob Title: ${params.jobTitle}\nRole: ${params.freelancerType}\nBudget: ${params.budget ?? 'N/A'}\nJob Description: ${params.jobDescription}\n\nFreelancer Summary: ${params.freelancerProfileSummary ?? 'Not provided'}\nPreferred Rate: ${params.preferredRate ?? 'Flexible'}\n\nStructure:\n- Personalized greeting\n- Two-sentence summary aligning experience to the job\n- 3 bullet points of relevant skills/achievements\n- Estimated cost or hourly rate with rationale\n- Short closing with CTA\n\nKeep it under 180 words. Use a friendly, confident tone.`;

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert freelance proposal writer who is concise and tailored.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
  });

  const text = completion.choices[0]?.message?.content ?? '';
  return text.trim();
}