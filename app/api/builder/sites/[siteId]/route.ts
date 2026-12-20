import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';
export async function GET(_request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken(); if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token); if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const r = await builderRest('builder_sites?select=*&id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + user.id, token);
  const sites = await r.json(); if (!r.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const p = await builderRest('builder_pages?select=*&site_id=eq.' + encodeURIComponent(siteId) + '&order=sort_order.asc', token);
  return NextResponse.json({ site: sites[0], pages: await p.json() });
}
export async function PATCH(request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken(); if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token); if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params; const body = await request.json();
  const r = await builderRest('builder_pages?id=eq.' + encodeURIComponent(String(body.pageId)) + '&site_id=eq.' + encodeURIComponent(siteId), token, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ title: String(body.title || 'Home').slice(0,100), content_json: Array.isArray(body.content) ? body.content : [] }) });
  const data = await r.json(); return NextResponse.json(r.ok ? { ok: true, page: data[0] } : { error: 'Could not save your changes.' }, { status: r.status });
}
