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
  const owned = await builderRest('builder_sites?select=id&owner_id=eq.' + user.id + '&id=eq.' + encodeURIComponent(siteId), token);
  const ownedSites = await owned.json();
  if (!owned.ok || !ownedSites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  if (typeof body.pageId !== 'string' || !body.pageId) return NextResponse.json({ error: 'A valid page is required.' }, { status: 400 });
  const pageUpdate: Record<string, unknown> = { title: String(body.title || 'Home').slice(0,100), content_json: Array.isArray(body.content) ? body.content : [] };
  if (body.seo && typeof body.seo === 'object' && !Array.isArray(body.seo)) {
    pageUpdate.seo_json = { title: String(body.seo.title || '').slice(0,70), description: String(body.seo.description || '').slice(0,180) };
  }
  const r = await builderRest('builder_pages?id=eq.' + encodeURIComponent(String(body.pageId)) + '&site_id=eq.' + encodeURIComponent(siteId), token, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(pageUpdate) });
  const data = await r.json();
  if (!r.ok) return NextResponse.json({ error: 'Could not save your changes.' }, { status: r.status });
  if (body.settings && typeof body.settings === 'object' && !Array.isArray(body.settings)) {
    const siteUpdate = await builderRest('builder_sites?id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + user.id, token, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ settings: body.settings }) });
    if (!siteUpdate.ok) return NextResponse.json({ error: 'Page saved, but website branding could not be saved.' }, { status: siteUpdate.status });
  }
  return NextResponse.json({ ok: true, page: data[0] });
}

export async function DELETE(_request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const owned = await builderRest('builder_sites?select=id&owner_id=eq.' + user.id + '&id=eq.' + encodeURIComponent(siteId), token);
  const sites = await owned.json();
  if (!owned.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });

  // Remove dependent records first so deletion works even when the database does not cascade.
  for (const table of ['builder_publish_logs', 'builder_site_versions', 'builder_pages']) {
    const response = await builderRest(table + '?site_id=eq.' + encodeURIComponent(siteId), token, { method: 'DELETE' });
    if (!response.ok) return NextResponse.json({ error: 'Could not safely remove this website data. No website record was deleted.' }, { status: response.status });
  }
  const removed = await builderRest('builder_sites?id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + user.id, token, { method: 'DELETE' });
  if (!removed.ok) return NextResponse.json({ error: 'Could not delete this website.' }, { status: removed.status });
  return NextResponse.json({ ok: true });
}
