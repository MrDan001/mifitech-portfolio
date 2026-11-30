import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // One canonical host: send www to the bare domain so search engines index a single version.
      { source: '/:path*', has: [{ type: 'host', value: 'www.mifitech.top' }], destination: 'https://mifitech.top/:path*', permanent: true },
      // Consolidate the original service URLs onto the current primary service pages.
      { source: '/services/web-design', destination: '/website-design', permanent: true },
      { source: '/services/ecommerce-development', destination: '/ecommerce-website-development', permanent: true },
      { source: '/services/custom-web-applications', destination: '/web-application-development', permanent: true },
      { source: '/services/business-software', destination: '/business-management-software', permanent: true },
      { source: '/services/seo-growth', destination: '/seo-services', permanent: true },
      { source: '/mifitech-android.apk', destination: '/mifitech.apk', permanent: false },
    ];
  },
};

// On a production build, copy the stock photos the site uses onto our own domain first.
// The script never throws, and sets a flag so build workers do not repeat the work.
export default async function config(phase: string): Promise<NextConfig> {
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.MIFI_IMAGES_DONE) {
    process.env.MIFI_IMAGES_DONE = '1';
    try {
      const { run } = await import('./scripts/localize-images.mjs');
      await run();
    } catch (error) {
      console.log('[images] skipped:', error instanceof Error ? error.message : error);
    }
  }
  return nextConfig;
}
