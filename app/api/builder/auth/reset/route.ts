// Path: app/api/builder/auth/reset/route.ts
import { NextResponse } from 'next/server';
import { authConfig } from '@/lib/builder-auth';
import { clientIp, isLimited, record } from '@/lib/rate-limit';

const HOUR = 60 * 60 * 1000;
const JWT_RE = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const EXPIRED = 'This reset link is invalid or has expired. Request a new one.';

export async function POST(request: Request) {
  const { url, key } = authConfig();
  if (!url || !key) return NextResponse.json({ error: 'Password reset is temporarily unavailable. Please contact MifiTech support.' }, { status: 503 });

  const ipKey = 'reset:ip:' + clientIp(request);
  if (isLimited(ipKey, 10, HOUR)) return NextResponse.json({ error: 'Too many attempts. Please wait a while and try again.' }, { status: 429, headers: { 'Retry-After': '3600' } });
  record(ipKey, HOUR);

  const body = await request.json().catch(() => null);
  const password = String(body?.password || '');
  if (password.length < 8 || password.length > 72) return NextResponse.json({ error: 'Use a password between 8 and 72 characters.' }, { status: 400 });

  // The email link arrives either as ?token_hash=... (custom email template) or as #access_token=... (Supabase default).
  let accessToken = '';
  const tokenHash = typeof body?.tokenHash === 'string' ? body.tokenHash.trim() : '';
  if (tokenHash) {
    if (tokenHash.length > 200) return NextResponse.json({ error: EXPIRED }, { status: 400 });
    const verified = await fetch(url + '/auth/v1/verify', {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'recovery', token_hash: tokenHash }), cache: 'no-store',
    }).catch(() => null);
    const data = verified ? await verified.json().catch(() => ({})) : {};
    if (!verified?.ok || !data.access_token) return NextResponse.json({ error: EXPIRED }, { status: 400 });
    accessToken = data.access_token;
  } else if (typeof body?.accessToken === 'string' && JWT_RE.test(body.accessToken) && body.accessToken.length < 4000) {
    accessToken = body.accessToken;
  } else {
    return NextResponse.json({ error: EXPIRED }, { status: 400 });
  }

  const updated = await fetch(url + '/auth/v1/user', {
    method: 'PUT',
    headers: { apikey: key, Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }), cache: 'no-store',
  }).catch(() => null);
  if (!updated) return NextResponse.json({ error: 'We could not reach the account service. Please try again in a moment.' }, { status: 502 });
  if (!updated.ok) {
    const data = await updated.json().catch(() => ({}));
    const code = data.error_code || data.code || '';
    if (updated.status === 401 || updated.status === 403) return NextResponse.json({ error: EXPIRED }, { status: 400 });
    if (code === 'same_password') return NextResponse.json({ error: 'Choose a password you have not used before.' }, { status: 422 });
    if (code === 'weak_password') return NextResponse.json({ error: data.msg || 'That password is too easy to guess. Choose a stronger one.' }, { status: 422 });
    return NextResponse.json({ error: data.msg || data.message || 'Could not update your password.' }, { status: updated.status });
  }
  return NextResponse.json({ ok: true });
}
