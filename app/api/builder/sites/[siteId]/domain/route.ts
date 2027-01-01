import { NextResponse } from 'next/server';
import { builderRest, builderToken, builderUser } from '@/lib/builder-auth';
import { db } from '@/lib/backend';
import { billingState } from '@/lib/builder-billing';
import { billingRow } from '@/lib/builder-billing-user';
import { addDomain, cleanHostname, dnsRecords, domainStatus, domainsConfigured, removeDomain, type VerificationRecord } from '@/lib/vercel-domains';
import { clientIp, isLimited, record } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const UUID = /^[0-9a-f-]{36}$/i;
type Row = { id: string; hostname: string; verification_status: string };

async function owner(siteId: string) {
  if (!UUID.test(siteId)) return null;
  const token = await builderToken();
  if (!token) return null;
  const user = await builderUser(token);
  if (!user?.id) return null;
  const r = await builderRest('builder_sites?select=id&id=eq.' + siteId + '&owner_id=eq.' + encodeURIComponent(user.id), token);
  const rows = await r.json().catch(() => []);
  return r.ok && rows?.length ? { userId: String(user.id) } : null;
}
const current = async (siteId: string) => (await db<Row[]>('builder_domains?select=id,hostname,verification_status&kind=eq.custom&site_id=eq.' + siteId + '&limit=1'))[0] || null;

async function view(siteId: string, userId: string) {
  const plan = billingState(await billingRow(userId)).state === 'free' ? 'free' : 'paid';
  let row = await current(siteId);
  let verification: VerificationRecord[] = [];
  let live = false;
  if (row && domainsConfigured()) {
    const st = await domainStatus(row.hostname);
    if (st) {
      verification = st.verification;
      live = st.verified && !st.misconfigured;
      const next = live ? 'verified' : 'pending';
      if (next !== row.verification_status) { await db('builder_domains?id=eq.' + row.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ verification_status: next }) }); row = { ...row, verification_status: next }; }
    }
  } else if (row) live = row.verification_status === 'verified';
  return { plan, configured: domainsConfigured(), domain: row ? { hostname: row.hostname, live, records: live ? [] : dnsRecords(row.hostname, verification) } : null };
}

export async function GET(_req: Request, ctx: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await ctx.params;
  const o = await owner(siteId);
  if (!o) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  try { return NextResponse.json(await view(siteId, o.userId)); }
  catch (error) { console.error('Domain check failed:', error instanceof Error ? error.message : 'unknown'); return NextResponse.json({ error: 'Could not check your domain. Please try again.' }, { status: 503 }); }
}

export async function POST(request: Request, ctx: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await ctx.params;
  const o = await owner(siteId);
  if (!o) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const key = 'domain:' + o.userId + ':' + clientIp(request);
  if (isLimited(key, 10, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many attempts. Please wait a few minutes.' }, { status: 429 });
  record(key, 10 * 60 * 1000);
  if (!domainsConfigured()) return NextResponse.json({ error: 'Custom domains are not switched on yet. Please contact us.' }, { status: 503 });
  try {
    if (billingState(await billingRow(o.userId)).state === 'free') return NextResponse.json({ error: 'Connecting your own domain is part of the paid plan.', upgrade: true }, { status: 402 });
    const body = await request.json().catch(() => null);
    const hostname = cleanHostname(body?.hostname);
    if (!hostname) return NextResponse.json({ error: 'Enter a domain like www.yourbusiness.com (not a mifitech.top address).' }, { status: 400 });
    if (await current(siteId)) return NextResponse.json({ error: 'This website already has a domain. Remove it first to use a different one.' }, { status: 409 });
    // Reserve the name first: the database allows each domain on one website only.
    const taken = await db<any[]>('builder_domains?select=id&hostname=eq.' + encodeURIComponent(hostname) + '&limit=1');
    if (taken.length) return NextResponse.json({ error: 'That domain is already connected to a website.' }, { status: 409 });
    await db('builder_domains', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ site_id: siteId, hostname, kind: 'custom', verification_status: 'pending', is_primary: true }) });
    const added = await addDomain(hostname);
    if (!added.ok) {
      await db('builder_domains?site_id=eq.' + siteId + '&hostname=eq.' + encodeURIComponent(hostname), { method: 'DELETE' }).catch(() => null);
      const msg = added.code === 'in_use' ? 'That domain is already in use elsewhere. If it is yours, contact us and we will help.' : added.code === 'invalid' ? 'That does not look like a valid domain.' : 'Could not connect the domain. Please try again.';
      return NextResponse.json({ error: msg }, { status: added.code === 'in_use' ? 409 : 400 });
    }
    return NextResponse.json(await view(siteId, o.userId), { status: 201 });
  } catch (error) {
    console.error('Domain connect failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Could not connect the domain. Please try again.' }, { status: 503 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await ctx.params;
  const o = await owner(siteId);
  if (!o) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  try {
    const row = await current(siteId);
    if (!row) return NextResponse.json({ ok: true });
    if (domainsConfigured() && !(await removeDomain(row.hostname))) return NextResponse.json({ error: 'Could not remove the domain. Please try again.' }, { status: 503 });
    await db('builder_domains?id=eq.' + row.id, { method: 'DELETE' });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not remove the domain. Please try again.' }, { status: 503 });
  }
}
