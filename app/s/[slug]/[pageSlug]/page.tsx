import { notFound } from 'next/navigation';
import { getPublished } from '@/lib/published-site';
import PublishedView from '../PublishedView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string; pageSlug: string }> }) {
  const { slug, pageSlug } = await params;
  const data = await getPublished(slug);
  const page = data?.snapshot?.pages?.find((item: any) => item.slug === pageSlug);
  if (!data || !page) return { title: 'Page not found' };
  const title = page.seo_json?.title || page.title + ' | ' + data.site.name;
  const description = page.seo_json?.description || data.site.name;
  const logo = data.site.settings?.siteChrome?.headerLogoUrl;
  return {
    title,
    description,
    openGraph: { title, description, siteName: data.site.name, type: 'website', images: logo ? [{ url: logo }] : undefined },
    twitter: { card: logo ? 'summary_large_image' : 'summary', title, description, images: logo ? [logo] : undefined },
    icons: logo ? { icon: logo } : undefined
  };
}

export default async function PublishedSubpage({ params }: { params: Promise<{ slug: string; pageSlug: string }> }) {
  const { slug, pageSlug } = await params;
  const data = await getPublished(slug);
  if (!data) notFound();
  const page = data.snapshot.pages?.find((item: any) => item.slug === pageSlug && !item.is_homepage);
  if (!page) notFound();
  return <PublishedView data={data} blocks={page.content_json || []} isHome={false} />;
}
