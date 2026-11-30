import type { NextConfig } from 'next';

const APK_URL = 'https://bfhgvfe1ot7xijb4.public.blob.vercel-storage.com/android/mifitech.apk';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/mifitech-android.apk', destination: APK_URL, permanent: false }];
  },
};

export default nextConfig;
