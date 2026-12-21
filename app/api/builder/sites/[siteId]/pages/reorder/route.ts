import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';

export async function POST(request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const owned = await builderRest('builder_sites?select=id&owner_id=eq.' + encodeURIComponent(user.id) + '&id=eq.' + encodeURIComponent(siteId), token);
  const sites = await owned.json().catch(() => []);
  if (!owned.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });

  const body = await request.json().catch(() => null);
  const ids = body?.pageIds;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 20 || ids.some((id: unknown) => typeof id !== 'string') || new Set(ids).size !== ids.length) {
    return NextResponse.json({ error: 'Provide a valid page order.' }, { status: 400 });
  }
  const response = await builderRest('builder_pages?select=id,is_homepage&site_id=eq.' + encodeURIComponent(siteId), token);
  const pages = await response.json().catch(() => []);
  if (!response.ok || !Array.isArray(pages) || pages.length !== ids.length || pages.some((page: any) => !ids.includes(page.id))) {
    return NextResponse.json({ error: 'The page list changed. Refresh and try again.' }, { status: 409 });
  }
  const updates = await Promise.all(ids.map((id: string, index: number) => builderRest(
    'builder_pages?id=eq.' + encodeURIComponent(id) + '&site_id=eq.' + encodeURIComponent(siteId),
    token,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ sort_order: index }) }
  )));
  const failed = updates.find((item) => !item.ok);
  if (failed) return NextResponse.json({ error: 'Could not save the new page order.' }, { status: failed.status });
  return NextResponse.json({ ok: true, pageIds: ids });
}
