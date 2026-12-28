import { notFound } from 'next/navigation';
import { getPublished } from '@/lib/published-site';
import PublishedView from './PublishedView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  const home = data?.snapshot?.pages?.find((page: any) => page.is_homepage) || data?.snapshot?.pages?.[0];
  const title = home?.seo_json?.title || data?.site?.name || 'Website';
  const description = home?.seo_json?.description || 'Business website';
  const logo = data?.site?.settings?.siteChrome?.headerLogoUrl;
  return { title, description, openGraph: { title, description, siteName: data?.site?.name || title, type: 'website', images: logo ? [{ url: logo }] : undefined }, twitter: { card: logo ? 'summary_large_image' : 'summary', title, description, images: logo ? [logo] : undefined }, icons: logo ? { icon: logo } : undefined };
}

export default async function PublishedSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  if (!data) notFound();
  const page = data.snapshot.pages?.find((p: any) => p.is_homepage) || data.snapshot.pages?.[0];
  return <PublishedView data={data} blocks={page?.content_json || []} isHome />;
}
