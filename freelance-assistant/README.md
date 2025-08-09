# Freelance Assistant

A Next.js + TypeScript app to scrape jobs, generate proposals with OpenAI, apply, and track follow-ups.

## Setup

1. Copy env template

```bash
cp .env.local.example .env.local
```

2. Fill in `.env.local` values
- Firebase client (web app) keys
- Firebase Admin credentials (Service Account)
- OpenAI API key
- Optional OAuth creds for Upwork/Freelancer and Apify token

3. Firebase
- Create a Firebase project
- Enable Authentication (Email/Password and Google)
- Create a Web App to obtain client config
- Create a Service Account key and paste into env

4. Install and run

```bash
npm i
npm run dev
```

Open http://localhost:3000

## Features
- Email/Google sign-in
- Scrape jobs from a URL (basic, extend selectors for platforms)
- Generate proposals via OpenAI
- Save proposals, update status, set follow-up dates

## Notes
- Upwork/Freelancer APIs are not yet wired. Add OAuth at `src/app/api/oauth/*` (stubs TBD) and job/proposal endpoints once credentials and scopes are confirmed.
- Scraping public pages may violate platform ToS. Prefer official APIs.
