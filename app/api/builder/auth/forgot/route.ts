// Path: app/api/builder/auth/forgot/route.ts
import { NextResponse } from 'next/server';
import { authConfig } from '@/lib/builder-auth';
import { clientIp, isLimited, record } from '@/lib/rate-limit';

const HOUR = 60 * 60 * 1000;
const RESET_URL = 'https://mifitech.top/builder/reset-password';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SENT = 'If an account exists for that email, we have sent a link to reset your password. Check your inbox and spam folder.';

export async function POST(request: Request) {
  const { url, key } = authConfig();
  if (!url || !key) return NextResponse.json({ error: 'Password reset is temporarily unavailable. Please contact MifiTech support.' }, { status: 503 });

  const body = await request.json().catch(() => null);
  const email = String(body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return NextResponse.json({ error: 'Enter the email address you signed up with.' }, { status: 400 });

  const ipKey = 'forgot:ip:' + clientIp(request);
  const emailKey = 'forgot:email:' + email;
  if (isLimited(ipKey, 6, HOUR) || isLimited(emailKey, 3, HOUR)) {
    return NextResponse.json({ error: 'Too many reset requests. Please wait a while before trying again.' }, { status: 429, headers: { 'Retry-After': '3600' } });
  }
  record(ipKey, HOUR); record(emailKey, HOUR);

  try {
    const response = await fetch(url + '/auth/v1/recover?redirect_to=' + encodeURIComponent(RESET_URL), {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json', Origin: 'https://mifitech.top', Referer: 'https://mifitech.top/' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
    });
    if (response.status === 429) return NextResponse.json({ error: 'We are limiting reset emails right now. Please wait a minute and try again.' }, { status: 429, headers: { 'Retry-After': '60' } });
  } catch {
    return NextResponse.json({ error: 'We could not reach the account service. Please try again in a moment.' }, { status: 502 });
  }
  // The same answer whether or not the account exists, so this form cannot be used to discover who has an account.
  return NextResponse.json({ ok: true, message: SENT });
}
