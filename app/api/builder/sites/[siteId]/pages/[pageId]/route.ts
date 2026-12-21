import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';

export async function DELETE(_request: Request, context: { params: Promise<{ siteId: string; pageId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId, pageId } = await context.params;
  const owned = await builderRest('builder_sites?select=id&owner_id=eq.' + user.id + '&id=eq.' + encodeURIComponent(siteId), token);
  const sites = await owned.json();
  if (!owned.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const pageResponse = await builderRest('builder_pages?select=id,is_homepage&site_id=eq.' + encodeURIComponent(siteId) + '&id=eq.' + encodeURIComponent(pageId), token);
  const pages = await pageResponse.json();
  if (!pageResponse.ok || !pages?.length) return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
  if (pages[0].is_homepage) return NextResponse.json({ error: 'The homepage cannot be deleted.' }, { status: 400 });
  const removed = await builderRest('builder_pages?id=eq.' + encodeURIComponent(pageId) + '&site_id=eq.' + encodeURIComponent(siteId), token, { method: 'DELETE' });
  if (!removed.ok) return NextResponse.json({ error: 'Could not delete this page.' }, { status: removed.status });
  return NextResponse.json({ ok: true });
}
