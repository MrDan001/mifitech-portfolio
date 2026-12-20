import { NextResponse } from 'next/server';
import { authConfig, ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/builder-auth';

const LOGIN_URL = 'https://mifitech.top/builder/login';
const DASHBOARD_URL = 'https://mifitech.top/builder/dashboard';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const tokenHash = requestUrl.searchParams.get('token_hash') || '';
  const type = requestUrl.searchParams.get('type') || '';

  const redirect = (status: 'confirmed' | 'failed') =>
    NextResponse.redirect(new URL(status === 'confirmed' ? DASHBOARD_URL : `${LOGIN_URL}?confirmation=failed`));

  if (!tokenHash || type !== 'email') return redirect('failed');

  const { url, key } = authConfig();
  if (!url || !key) return redirect('failed');

  let response: Response;
  try {
    response = await fetch(url + '/auth/v1/verify', {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token_hash: tokenHash, type: 'email' }),
      cache: 'no-store',
    });
  } catch {
    return redirect('failed');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) return redirect('failed');

  const result = redirect('confirmed');
  result.cookies.set(ACCESS_COOKIE, data.access_token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: data.expires_in || 3600,
  });
  if (data.refresh_token) {
    result.cookies.set(REFRESH_COOKIE, data.refresh_token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return result;
}
