// Server-only billing steps shared by the Paystack webhook and the "I have paid" check.
import { db } from '@/lib/backend';
import { verifyTransaction } from '@/lib/paystack';
import { PERIODS, extendPaidUntil, type PeriodId } from '@/lib/builder-billing';

type Payment = { id: string; owner_id: string; amount: number; currency: string; status: string; event_metadata: { period?: PeriodId } | null };

/**
 * Confirms a payment with Paystack, then switches paid access on. Safe to call many times:
 * only the call that moves the payment from "pending" to "success" adds the time.
 */
export async function finalizePayment(reference: string): Promise<{ ok: boolean; status: 'success' | 'pending' | 'failed' | 'unknown'; alreadyDone?: boolean }> {
  if (!/^[A-Za-z0-9_.-]{8,120}$/.test(reference)) return { ok: false, status: 'unknown' };
  const rows = await db<Payment[]>('builder_payments?select=id,owner_id,amount,currency,status,event_metadata&provider=eq.paystack&provider_reference=eq.' + encodeURIComponent(reference) + '&limit=1');
  const payment = rows[0];
  if (!payment) return { ok: false, status: 'unknown' };
  if (payment.status === 'success') return { ok: true, status: 'success', alreadyDone: true };

  const verified = await verifyTransaction(reference);
  if (verified.status !== 'success') return { ok: false, status: verified.status === 'failed' || verified.status === 'abandoned' ? 'failed' : 'pending' };
  // The amount Paystack took must be exactly what we asked for.
  if (Math.round(Number(payment.amount) * 100) !== verified.amount || (verified.currency && verified.currency !== payment.currency)) {
    await db('builder_payments?id=eq.' + payment.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status: 'mismatch' }) });
    return { ok: false, status: 'failed' };
  }
  const period = payment.event_metadata?.period;
  if (!period || !PERIODS[period]) return { ok: false, status: 'failed' };

  // Claim the payment. If another call already did, this returns no rows and we add nothing.
  const claimed = await db<Payment[]>('builder_payments?id=eq.' + payment.id + '&status=eq.pending&select=id', {
    method: 'PATCH', headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ status: 'success', verified_at: new Date().toISOString() }),
  });
  if (!claimed.length) return { ok: true, status: 'success', alreadyDone: true };

  const current = (await db<{ paid_until: string | null }[]>('builder_billing?select=paid_until&user_id=eq.' + payment.owner_id + '&limit=1'))[0]?.paid_until;
  const until = extendPaidUntil(current, PERIODS[period].months).toISOString();
  await db('builder_billing?on_conflict=user_id', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: payment.owner_id, paid_until: until, updated_at: new Date().toISOString() }),
  });
  return { ok: true, status: 'success' };
}
