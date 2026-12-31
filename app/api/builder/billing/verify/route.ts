import { NextResponse } from 'next/server';
import { db } from '@/lib/backend';
import { finalizePayment } from '@/lib/builder-billing-server';
import { signedInBuilder } from '@/lib/builder-billing-user';
import { paystackConfigured } from '@/lib/paystack';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Backup for the webhook: the page the user returns to asks us to confirm their own payment.
export async function POST(request: Request) {
  const user = await signedInBuilder();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const reference = String(body?.reference || '');
  if (!/^[A-Za-z0-9_.-]{8,120}$/.test(reference) || !paystackConfigured()) return NextResponse.json({ error: 'Invalid payment.' }, { status: 400 });
  try {
    const own = await db<any[]>('builder_payments?select=id&provider_reference=eq.' + encodeURIComponent(reference) + '&owner_id=eq.' + user.id + '&limit=1');
    if (!own.length) return NextResponse.json({ error: 'Payment not found.' }, { status: 404 });
    const result = await finalizePayment(reference);
    return NextResponse.json({ status: result.status });
  } catch (error) {
    console.error('Billing verify failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Could not confirm the payment yet. Please refresh in a minute.' }, { status: 503 });
  }
}
