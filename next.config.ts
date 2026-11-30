import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/mifitech-android.apk', destination: '/mifitech.apk', permanent: false }];
  },
};

export default nextConfig;
