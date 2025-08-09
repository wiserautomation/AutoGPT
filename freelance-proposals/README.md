# Freelance Proposals Assistant

A Next.js app that lets freelancers link accounts, scrape jobs, generate AI proposals, and track submissions.

## Setup

1. Copy env example:

```bash
cp .env.local.example .env.local
```

2. Fill in required environment variables:
- `OPENAI_API_KEY`
- Firebase client keys (`NEXT_PUBLIC_FIREBASE_*`)
- Firebase Admin (`FIREBASE_*` with base64 private key)
- Optional: `APIFY_TOKEN` for scraping via Apify
- Optional: OAuth placeholders for Upwork/Freelancer

3. Dev server:

```bash
npm run dev
```

## Notes
- API routes:
  - `POST /api/scrape` { userId, searchUrl }
  - `POST /api/proposals` { userId, job, profile? }
  - `GET /api/track?userId=...` list proposals
  - `POST /api/track` { id, status }
- Upwork/Freelancer OAuth endpoints are placeholders. Verify terms of service and implement full OAuth flows before production.
- If APIs are unavailable, configure an Apify actor tailored to the target site.
