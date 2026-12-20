import { NextResponse } from 'next/server';
import { authConfig, ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/builder-auth';
export async function POST(request: Request) {
  const { url, key } = authConfig();
  const body = await request.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const fullName = String(body.fullName || '').trim();
  if (!email || password.length < 8 || !fullName) return NextResponse.json({ error: 'Enter your name, a valid email and a password of at least 8 characters.' }, { status: 400 });
  const response = await fetch(url + '/auth/v1/signup', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, data: { full_name: fullName } }) });
  const data = await response.json();
  if (!response.ok) return NextResponse.json({ error: data.msg || data.message || data.error_description || 'Unable to create your account.' }, { status: response.status });
  const result = NextResponse.json({ ok: true, needsEmailConfirmation: !data.access_token, message: data.access_token ? 'Account created.' : 'Check your email to confirm your account, then sign in.' });
  if (data.access_token) {
    result.cookies.set(ACCESS_COOKIE, data.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: data.expires_in || 3600 });
    if (data.refresh_token) result.cookies.set(REFRESH_COOKIE, data.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  }
  return result;
}
