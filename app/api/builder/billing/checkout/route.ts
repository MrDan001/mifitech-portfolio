import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { db } from '@/lib/backend';
import { PERIODS, periodPrice, type PeriodId } from '@/lib/builder-billing';
import { billingRow, signedInBuilder } from '@/lib/builder-billing-user';
import { initializeTransaction, paystackConfigured } from '@/lib/paystack';
import { clientIp, isLimited, record } from '@/lib/rate-limit';
import { SITE_URL } from '@/lib/contact';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const TEN_MINUTES = 10 * 60 * 1000;

export async function POST(request: Request) {
  const user = await signedInBuilder();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const key = 'billing:' + user.id + ':' + clientIp(request);
  if (isLimited(key, 8, TEN_MINUTES)) return NextResponse.json({ error: 'Too many attempts. Please wait a few minutes.' }, { status: 429 });
  const body = await request.json().catch(() => null);
  const period = String(body?.period || '') as PeriodId;
  if (!PERIODS[period]) return NextResponse.json({ error: 'Choose how long you want to pay for.' }, { status: 400 });
  if (!paystackConfigured()) return NextResponse.json({ error: 'Online payment is not switched on yet. Please contact us.' }, { status: 503 });
  record(key, TEN_MINUTES);
  try {
    const row = await billingRow(user.id);
    if (row?.comped) return NextResponse.json({ error: 'Your account already has paid access.' }, { status: 409 });
    // The price always comes from what the admin set for this user, never from the browser.
    const amount = periodPrice(row?.monthly_price_naira, period);
    if (!amount) return NextResponse.json({ error: 'No price has been set for you yet. Please contact us to agree your price.' }, { status: 409 });
    const reference = 'mt_' + user.id.slice(0, 8) + '_' + Date.now() + '_' + randomBytes(4).toString('hex');
    const tx = await initializeTransaction({ email: user.email, amountNaira: amount, reference, callbackUrl: SITE_URL + '/builder/billing/success', metadata: { ownerId: user.id, period } });
    await db('builder_payments', {
      method: 'POST', headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ owner_id: user.id, provider: 'paystack', provider_reference: reference, amount, currency: 'NGN', status: 'pending', event_metadata: { period, months: PERIODS[period].months } }),
    });
    return NextResponse.json({ url: tx.authorization_url });
  } catch (error) {
    console.error('Billing checkout failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Could not start the payment. Please try again.' }, { status: 503 });
  }
}
