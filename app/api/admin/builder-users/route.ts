import { NextResponse } from 'next/server';
import { db, isAdmin } from '@/lib/backend';
import { billingState } from '@/lib/builder-billing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const base = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const UUID = /^[0-9a-f-]{36}$/i;

async function authUsers(): Promise<Array<{ id: string; email: string; created_at: string; last_sign_in_at?: string }>> {
  const out: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`${base}/auth/v1/admin/users?page=${page}&per_page=200`, {
      cache: 'no-store',
      headers: { apikey: key, ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }) },
    });
    if (!r.ok) throw new Error('Could not read users.');
    const d = await r.json();
    const batch = d.users || [];
    out.push(...batch);
    if (batch.length < 200) break;
  }
  return out;
}

// Everyone who has a builder account, with their sites, price, paid-until date and payments.
export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  try {
    const [profiles, sites, billing, payments, users] = await Promise.all([
      db<any[]>('builder_profiles?select=id,full_name,created_at&limit=2000'),
      db<any[]>('builder_sites?select=id,owner_id,name,slug,status,industry&limit=5000'),
      db<any[]>('builder_billing?select=*&limit=2000'),
      db<any[]>('builder_payments?select=owner_id,amount,currency,status,created_at,verified_at,event_metadata&order=created_at.desc&limit=2000'),
      authUsers(),
    ]);
    const emailOf = new Map(users.map((u) => [u.id, u]));
    const items = profiles.map((p) => {
      const b = billing.find((x) => x.user_id === p.id) || null;
      const u = emailOf.get(p.id);
      return {
        id: p.id, name: p.full_name || '', email: u?.email || '', joined: p.created_at, lastSignIn: u?.last_sign_in_at || null,
        sites: sites.filter((s) => s.owner_id === p.id).map((s) => ({ id: s.id, name: s.name, slug: s.slug, status: s.status, industry: s.industry })),
        monthlyPrice: b?.monthly_price_naira ?? null, priceNote: b?.price_note ?? '', priceUpdatedAt: b?.price_updated_at ?? null,
        ...billingState(b), paidUntil: b?.paid_until ?? null,
        payments: payments.filter((x) => x.owner_id === p.id).slice(0, 10),
      };
    }).sort((a, z) => String(z.joined).localeCompare(String(a.joined)));
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Builder users failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Could not load builder users.' }, { status: 503 });
  }
}

// Set a price, or give or take away paid access, for one user.
export async function POST(request: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const userId = String(body.userId || '');
  if (!UUID.test(userId)) return NextResponse.json({ error: 'Invalid user.' }, { status: 400 });
  const exists = await db<any[]>('builder_profiles?select=id&id=eq.' + userId + '&limit=1').catch(() => []);
  if (!exists.length) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  const now = new Date().toISOString();
  let patch: Record<string, unknown>;
  if (body.action === 'price') {
    const raw = body.monthlyPrice;
    const price = raw === null || raw === '' ? null : Number(raw);
    if (price !== null && (!Number.isInteger(price) || price <= 0 || price > 100000000)) return NextResponse.json({ error: 'Enter a whole number of Naira, for example 15000.' }, { status: 400 });
    const note = String(body.note || '').trim();
    if (note.length > 500) return NextResponse.json({ error: 'The note is too long (500 characters at most).' }, { status: 400 });
    patch = { monthly_price_naira: price, price_note: note || null, price_updated_at: now };
  } else if (body.action === 'grant') {
    patch = { comped: true };
  } else if (body.action === 'revoke') {
    patch = { comped: false, paid_until: null };
  } else if (body.action === 'extend') {
    const months = Number(body.months);
    if (![1, 3, 6, 12].includes(months)) return NextResponse.json({ error: 'Choose 1, 3, 6 or 12 months.' }, { status: 400 });
    const rows = await db<any[]>('builder_billing?select=paid_until&user_id=eq.' + userId + '&limit=1').catch(() => []);
    const current = rows[0]?.paid_until;
    const startFrom = current && new Date(current) > new Date() ? new Date(current) : new Date();
    patch = { paid_until: new Date(startFrom.getTime() + months * 30 * 24 * 3600 * 1000).toISOString() };
  } else {
    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  }
  try {
    await db('builder_billing?on_conflict=user_id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: userId, ...patch, updated_at: now }),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Builder billing update failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 503 });
  }
}
