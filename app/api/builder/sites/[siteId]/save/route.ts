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
  if (!body || !Array.isArray(body.pages) || body.pages.length < 1 || body.pages.length > 20) {
    return NextResponse.json({ error: 'Could not validate your website pages.' }, { status: 400 });
  }
  const existingResponse = await builderRest('builder_pages?select=id&site_id=eq.' + encodeURIComponent(siteId), token);
  const existing = await existingResponse.json().catch(() => []);
  const ids = body.pages.map((page: any) => page?.id);
  if (!existingResponse.ok || !Array.isArray(existing) || existing.length !== ids.length || new Set(ids).size !== ids.length || existing.some((row: any) => !ids.includes(row.id))) {
    return NextResponse.json({ error: 'Your page list changed. Refresh the editor and try again.' }, { status: 409 });
  }

  if (body.pages.some((page: any) => !page || typeof page.id !== 'string' || typeof page.title !== 'string' || !Array.isArray(page.content_json))) return NextResponse.json({ error: 'One of your pages has invalid content.' }, { status: 400 });

  const updates = await Promise.all(body.pages.map((page: any) => {
    const seo = page.seo_json && typeof page.seo_json === 'object' && !Array.isArray(page.seo_json) ? page.seo_json : {};
    return builderRest('builder_pages?id=eq.' + encodeURIComponent(page.id) + '&site_id=eq.' + encodeURIComponent(siteId), token, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        title: page.title.trim().slice(0, 100) || 'Untitled page',
        content_json: page.content_json.slice(0, 80),
        seo_json: { title: String(seo.title || '').slice(0, 70), description: String(seo.description || '').slice(0, 180) }
      })
    });
  }));
  const failed = updates.find((response) => !response.ok);
  if (failed) return NextResponse.json({ error: 'Some page changes could not be saved. Please retry before publishing.' }, { status: failed.status });

  if (body.settings && typeof body.settings === 'object' && !Array.isArray(body.settings)) {
    const settingsResponse = await builderRest('builder_sites?id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + encodeURIComponent(user.id), token, {
      method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ settings: body.settings })
    });
    if (!settingsResponse.ok) return NextResponse.json({ error: 'Pages were saved, but website settings could not be saved.' }, { status: settingsResponse.status });
  }
  return NextResponse.json({ ok: true, savedPages: updates.length });
}
