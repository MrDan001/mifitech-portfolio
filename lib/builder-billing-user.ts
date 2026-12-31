// Who is the signed-in builder user, plus their billing row. Server-only.
import { builderToken, builderUser } from '@/lib/builder-auth';
import { db } from '@/lib/backend';

export async function signedInBuilder() {
  const token = await builderToken();
  if (!token) return null;
  const user = await builderUser(token);
  if (!user?.id || !user.email) return null;
  return { id: String(user.id), email: String(user.email) };
}
export async function billingRow(userId: string) {
  const rows = await db<any[]>('builder_billing?select=monthly_price_naira,paid_until,comped&user_id=eq.' + encodeURIComponent(userId) + '&limit=1');
  return rows[0] || null;
}
