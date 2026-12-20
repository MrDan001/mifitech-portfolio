import { NextResponse } from 'next/server';
import { authConfig } from '@/lib/builder-auth';
export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { url, key } = authConfig(); const { slug } = await context.params;
  const r = await fetch(url + '/rest/v1/builder_sites?select=id,name,slug,industry,theme,settings,published_version_id,status&id=not.is.null&slug=eq.' + encodeURIComponent(slug) + '&status=eq.published', { headers: { apikey: key }, cache: 'no-store' });
  const sites = await r.json(); if (!r.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const s = sites[0];
  const v = await fetch(url + '/rest/v1/builder_site_versions?select=snapshot&id=eq.' + encodeURIComponent(s.published_version_id), { headers: { apikey: key }, cache: 'no-store' });
  const versions = await v.json(); if (!v.ok || !versions?.length) return NextResponse.json({ error: 'Published version unavailable.' }, { status: 404 });
  return NextResponse.json({ site: s, snapshot: versions[0].snapshot });
}
