import type { NextConfig } from 'next';

// The Android APK lives in Vercel Blob. Serving it through our own domain means
// the browser's download prompt shows mifitech.top instead of the storage hostname.
const APK_STORAGE_URL =
  'https://bfhgvfe1ot7xijb4.public.blob.vercel-storage.com/android/mifitech-android-v1.0.2.apk';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: '/mifitech-android.apk', destination: APK_STORAGE_URL }];
  },
  async headers() {
    return [
      {
        source: '/mifitech-android.apk',
        headers: [
          { key: 'Content-Type', value: 'application/vnd.android.package-archive' },
          { key: 'Content-Disposition', value: 'attachment; filename="MifiTech.apk"' },
          { key: 'Cache-Control', value: 'public, max-age=300' },
        ],
      },
    ];
  },
};

export default nextConfig;
