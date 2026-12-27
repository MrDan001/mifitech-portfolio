import { NextResponse } from 'next/server';
import { authConfig, ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/builder-auth';
import { clear, clientIp, isLimited, record } from '@/lib/rate-limit';

const WINDOW = 10 * 60 * 1000;
export async function POST(request: Request) {
  const { url, key } = authConfig();
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || '').trim().toLowerCase();
  const ipKey = 'login:ip:' + clientIp(request), emailKey = 'login:email:' + email;
  if (isLimited(ipKey, 20, WINDOW) || isLimited(emailKey, 6, WINDOW)) return NextResponse.json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.', code: 'rate_limited' }, { status: 429, headers: { 'Retry-After': '600' } });
  const response = await fetch(url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: String(body.password || '') }) });
  const data = await response.json();
  if (!response.ok || !data.access_token) { record(ipKey, WINDOW); record(emailKey, WINDOW); const code = data.code || data.error_code || ''; const error = code === 'email_not_confirmed' ? 'Please confirm your email using the link we sent before signing in. Check your inbox and spam folder.' : (data.msg || data.message || 'Email or password is incorrect.'); return NextResponse.json({ error, code }, { status: 401 }); }
  clear(emailKey);
  const result = NextResponse.json({ ok: true });
  result.cookies.set(ACCESS_COOKIE, data.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: data.expires_in || 3600 });
  result.cookies.set(REFRESH_COOKIE, data.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return result;
}
