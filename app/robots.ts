import type { MetadataRoute } from 'next';
import { getSeo } from '@/lib/backend';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeo();
  const root = String(seo.canonicalUrl).replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/proposal/', '/proposals/'],
      },
      // Explicit access for major AI discovery crawlers; sensitive routes remain disallowed.
      ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/admin', '/api/', '/proposal/', '/proposals/'],
      })),
    ],
    sitemap: root + '/sitemap.xml',
    host: root,
  };
}
