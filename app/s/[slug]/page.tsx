// Path: app/s/[slug]/page.tsx
import { notFound } from 'next/navigation';
import SiteView from '@/app/builder/SiteView';

export const dynamic = 'force-dynamic';

async function getPublished(slug: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return null;
  const response = await fetch(base + '/rest/v1/builder_sites?select=id,name,slug,industry,theme,settings,published_version_id,status&slug=eq.' + encodeURIComponent(slug) + '&status=eq.published', { headers: { apikey: key }, cache: 'no-store' });
  if (!response.ok) return null;
  const sites = await response.json();
  if (!sites?.length) return null;
  const site = sites[0];
  const versionResponse = await fetch(base + '/rest/v1/builder_site_versions?select=snapshot&id=eq.' + encodeURIComponent(site.published_version_id), { headers: { apikey: key }, cache: 'no-store' });
  if (!versionResponse.ok) return null;
  const versions = await versionResponse.json();
  if (!versions?.length) return null;
  return { site, snapshot: versions[0].snapshot };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  return { title: data?.snapshot?.pages?.[0]?.seo_json?.title || data?.site?.name || 'Website', description: data?.snapshot?.pages?.[0]?.seo_json?.description || 'Business website' };
}

export default async function PublishedSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  if (!data) notFound();
  const page = data.snapshot.pages?.find((p: any) => p.is_homepage) || data.snapshot.pages?.[0];
  return <SiteView name={data.site.name} blocks={page?.content_json || []} settings={data.site.settings} />;
}
