import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const path = url.pathname; // /api/auth/[provider]
  const parts = path.split('/');
  const provider = parts[parts.length - 1] || '';

  if (provider === 'upwork') {
    const redirectUri = process.env.UPWORK_REDIRECT_URI ?? '';
    const clientId = process.env.UPWORK_CLIENT_ID ?? '';
    const authUrl = `https://www.upwork.com/ab/account-security/oauth2/authorize?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=freelancer%3Aread%20freelancer%3Awrite`;
    return Response.redirect(authUrl, 302);
  }

  if (provider === 'freelancer') {
    const redirectUri = process.env.FREELANCER_REDIRECT_URI ?? '';
    const clientId = process.env.FREELANCER_CLIENT_ID ?? '';
    const authUrl = `https://www.freelancer.com/api/oauth/authorize?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read%20write`;
    return Response.redirect(authUrl, 302);
  }

  return new Response('Unsupported provider', { status: 400 });
}