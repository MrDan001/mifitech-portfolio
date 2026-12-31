// One place for the builder's billing rules, used by the admin screen, checkout and the webhook.
export type PeriodId = 'quarterly' | 'biannual' | 'annual';
export const PERIODS: Record<PeriodId, { id: PeriodId; label: string; months: number; discount: number }> = {
  quarterly: { id: 'quarterly', label: '3 months', months: 3, discount: 0 },
  biannual: { id: 'biannual', label: '6 months', months: 6, discount: 10 },
  annual: { id: 'annual', label: '12 months', months: 12, discount: 20 },
};

/** Price for a period, from the monthly rate the admin set for this user. Null means no price has been agreed yet. */
export function periodPrice(monthlyNaira: number | null | undefined, period: PeriodId): number | null {
  if (!monthlyNaira || monthlyNaira <= 0 || !PERIODS[period]) return null;
  const { months, discount } = PERIODS[period];
  return Math.round(monthlyNaira * months * (1 - discount / 100));
}

export type BillingRow = { monthly_price_naira: number | null; paid_until: string | null; comped: boolean } | null | undefined;

/** free | paid (until a date) | complimentary (given by the admin). */
export function billingState(row: BillingRow, now = new Date()): { state: 'free' | 'paid' | 'comped'; until: string | null } {
  if (row?.comped) return { state: 'comped', until: row.paid_until };
  if (row?.paid_until && new Date(row.paid_until) > now) return { state: 'paid', until: row.paid_until };
  return { state: 'free', until: row?.paid_until || null };
}

/** New paid-until date: any time still left is kept, and the new period is added on top. */
export function extendPaidUntil(current: string | null | undefined, months: number, now = new Date()): Date {
  const base = current && new Date(current) > now ? new Date(current) : now;
  return new Date(base.getTime() + months * 30 * 24 * 60 * 60 * 1000);
}
