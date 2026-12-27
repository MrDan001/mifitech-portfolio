import { NextResponse } from 'next/server';
import { authConfig, ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/builder-auth';
import { clientIp, isLimited, record } from '@/lib/rate-limit';

const HOUR = 60 * 60 * 1000;

export async function POST(request: Request) {
  const { url, key } = authConfig();
  if (!url || !key) return NextResponse.json({ error: 'Account registration is temporarily unavailable. Please contact MifiTech support.' }, { status: 503 });

  const ipKey = 'signup:ip:' + clientIp(request);
  if (isLimited(ipKey, 8, HOUR)) return NextResponse.json({ error: 'Too many sign-up attempts from this connection. Please try again later.', code: 'rate_limited' }, { status: 429, headers: { 'Retry-After': '3600' } });
  record(ipKey, HOUR);

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Please check your registration details and try again.' }, { status: 400 }); }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const fullName = String(body.fullName || '').trim();
  if (!email || password.length < 8 || !fullName) return NextResponse.json({ error: 'Enter your name, a valid email and a password of at least 8 characters.' }, { status: 400 });

  let response: Response;
  try {
    const confirmationRedirect = 'https://mifitech.top/builder/login?confirmed=1';
    response = await fetch(url + '/auth/v1/signup?redirect_to=' + encodeURIComponent(confirmationRedirect), {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json', Origin: 'https://mifitech.top', Referer: 'https://mifitech.top/' },
      body: JSON.stringify({ email, password, data: { full_name: fullName } }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ error: 'We could not reach the account service. Please try again in a moment.' }, { status: 502 });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = data.code || data.error_code || '';
    if (response.status === 429 || code === 'over_email_send_rate_limit') {
      return NextResponse.json({
        error: 'Your registration may already have been received. Supabase is temporarily limiting confirmation emails. Check your inbox and spam folder for the first confirmation email. Avoid submitting again; wait before requesting another email. Once confirmed, sign in.',
        code: 'confirmation_email_rate_limited',
        retryAfterSeconds: 60,
      }, { status: 429, headers: { 'Retry-After': '60' } });
    }
    if (code === 'user_already_exists' || /already registered|already been registered/i.test(data.msg || data.message || '')) {
      return NextResponse.json({ error: 'An account with this email already exists. Sign in instead, or check your inbox if you have not confirmed it yet.', code: 'account_exists' }, { status: 409 });
    }
    return NextResponse.json({ error: data.msg || data.message || data.error_description || 'Unable to create your account.', code }, { status: response.status });
  }

  const result = NextResponse.json({
    ok: true,
    needsEmailConfirmation: !data.access_token,
    message: data.access_token ? 'Your account is ready. Taking you to your dashboard…' : 'Your account has been created. Check your email and spam folder for the confirmation link. After confirming, return here and sign in.',
  });
  if (data.access_token) {
    result.cookies.set(ACCESS_COOKIE, data.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: data.expires_in || 3600 });
    if (data.refresh_token) result.cookies.set(REFRESH_COOKIE, data.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  }
  return result;
}
