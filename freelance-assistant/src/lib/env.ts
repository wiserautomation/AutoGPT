import { z } from 'zod';

const EnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().default(''),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().default(''),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().default(''),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().default(''),

  FIREBASE_ADMIN_PROJECT_ID: z.string().default(''),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.string().default(''),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().default(''),

  OPENAI_API_KEY: z.string().default(''),

  UPWORK_CLIENT_ID: z.string().optional(),
  UPWORK_CLIENT_SECRET: z.string().optional(),
  UPWORK_REDIRECT_URI: z.string().optional(),
  UPWORK_SCOPE: z.string().optional(),

  FREELANCER_CLIENT_ID: z.string().optional(),
  FREELANCER_CLIENT_SECRET: z.string().optional(),
  FREELANCER_REDIRECT_URI: z.string().optional(),
  FREELANCER_SCOPE: z.string().optional(),

  APIFY_TOKEN: z.string().optional(),
});

export type AppEnv = z.infer<typeof EnvSchema> & { isConfigured: boolean };

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;

  const parsed = EnvSchema.safeParse({
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,

    FIREBASE_ADMIN_PROJECT_ID: process.env.FIREBASE_ADMIN_PROJECT_ID,
    FIREBASE_ADMIN_CLIENT_EMAIL: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    FIREBASE_ADMIN_PRIVATE_KEY: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),

    OPENAI_API_KEY: process.env.OPENAI_API_KEY,

    UPWORK_CLIENT_ID: process.env.UPWORK_CLIENT_ID,
    UPWORK_CLIENT_SECRET: process.env.UPWORK_CLIENT_SECRET,
    UPWORK_REDIRECT_URI: process.env.UPWORK_REDIRECT_URI,
    UPWORK_SCOPE: process.env.UPWORK_SCOPE,

    FREELANCER_CLIENT_ID: process.env.FREELANCER_CLIENT_ID,
    FREELANCER_CLIENT_SECRET: process.env.FREELANCER_CLIENT_SECRET,
    FREELANCER_REDIRECT_URI: process.env.FREELANCER_REDIRECT_URI,
    FREELANCER_SCOPE: process.env.FREELANCER_SCOPE,

    APIFY_TOKEN: process.env.APIFY_TOKEN,
  });

  if (!parsed.success) {
    console.error('Invalid environment variables', parsed.error.flatten());
    // Fallback to empty values to avoid build crash; runtime code should check isConfigured
    const empty = EnvSchema.parse({});
    cachedEnv = { ...empty, isConfigured: false };
    return cachedEnv;
  }

  const data = parsed.data;
  const isConfigured = Boolean(
    data.NEXT_PUBLIC_FIREBASE_API_KEY &&
    data.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    data.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    data.NEXT_PUBLIC_FIREBASE_APP_ID &&
    data.FIREBASE_ADMIN_PROJECT_ID &&
    data.FIREBASE_ADMIN_CLIENT_EMAIL &&
    data.FIREBASE_ADMIN_PRIVATE_KEY &&
    data.OPENAI_API_KEY
  );

  cachedEnv = { ...data, isConfigured } as AppEnv;
  return cachedEnv;
}