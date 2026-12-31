import { NextResponse } from 'next/server';
import { db } from '@/lib/backend';
import { PERIODS, billingState, periodPrice } from '@/lib/builder-billing';
import { billingRow, signedInBuilder } from '@/lib/builder-billing-user';
import { paystackConfigured } from '@/lib/paystack';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await signedInBuilder();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  try {
    const row = await billingRow(user.id);
    const payments = await db<any[]>('builder_payments?select=amount,currency,status,created_at&owner_id=eq.' + user.id + '&status=eq.success&order=created_at.desc&limit=20');
    const price = row?.monthly_price_naira ?? null;
    return NextResponse.json({
      ...billingState(row), hasPrice: !!price, monthlyPrice: price, canPay: !!price && paystackConfigured(),
      periods: Object.values(PERIODS).map((p) => ({ id: p.id, label: p.label, months: p.months, discount: p.discount, price: periodPrice(price, p.id) })),
      payments,
    });
  } catch {
    return NextResponse.json({ error: 'Could not load billing.' }, { status: 503 });
  }
}
