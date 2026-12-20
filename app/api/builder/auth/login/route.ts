import { NextResponse } from 'next/server';
import { authConfig, ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/builder-auth';
export async function POST(request: Request) {
  const { url, key } = authConfig();
  const body = await request.json();
  const response = await fetch(url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: String(body.email || '').trim().toLowerCase(), password: String(body.password || '') }) });
  const data = await response.json();
  if (!response.ok || !data.access_token) return NextResponse.json({ error: data.msg || data.message || 'Email or password is incorrect.' }, { status: 401 });
  const result = NextResponse.json({ ok: true });
  result.cookies.set(ACCESS_COOKIE, data.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: data.expires_in || 3600 });
  result.cookies.set(REFRESH_COOKIE, data.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return result;
}
