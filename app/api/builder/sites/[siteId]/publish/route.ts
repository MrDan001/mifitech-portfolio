import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';
export async function POST(_request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken(); if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token); if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const sr = await builderRest('builder_sites?select=id,name,slug,owner_id,settings&owner_id=eq.' + user.id + '&id=eq.' + encodeURIComponent(siteId), token);
  const sites = await sr.json(); if (!sr.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const pr = await builderRest('builder_pages?select=*&site_id=eq.' + encodeURIComponent(siteId) + '&order=sort_order.asc', token);
  const pages = await pr.json(); if (!pr.ok || !pages?.length || !pages.some((p: any) => p.is_homepage)) return NextResponse.json({ error: 'Add a homepage before publishing.' }, { status: 400 });
  const previous = await builderRest('builder_site_versions?select=version&site_id=eq.' + encodeURIComponent(siteId) + '&order=version.desc&limit=1', token);
  const previousRows = await previous.json();
  const nextVersion = previousRows?.[0]?.version ? Number(previousRows[0].version) + 1 : 1;
  const snapshot = { site: sites[0], pages, publishedAt: new Date().toISOString() };
  const vr = await builderRest('builder_site_versions', token, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ site_id: siteId, version: nextVersion, snapshot, created_by: user.id, published_at: new Date().toISOString() }) });
  const versions = await vr.json(); if (!vr.ok) return NextResponse.json({ error: 'Could not create a published version.' }, { status: vr.status });
  const version = versions[0];
  const ur = await builderRest('builder_sites?id=eq.' + encodeURIComponent(siteId) + '&owner_id=eq.' + user.id, token, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ status: 'published', published_version_id: version.id }) });
  const updated = await ur.json(); if (!ur.ok) return NextResponse.json({ error: 'Version saved but publishing failed. Please retry.' }, { status: ur.status });
  // The audit row must not block a successful publish, but a failure should be visible in the logs.
  const logged = await builderRest('builder_publish_logs', token, { method: 'POST', body: JSON.stringify({ site_id: siteId, actor: user.id, version_id: version.id, outcome: 'published', validation: { pages: pages.length, version: nextVersion } }) }).catch(() => null);
  if (!logged?.ok) console.error('Publish log not written for site ' + siteId + ' (status ' + (logged?.status ?? 'network error') + ').');
  return NextResponse.json({ ok: true, url: '/s/' + sites[0].slug, version: nextVersion, status: updated[0]?.status });
}
