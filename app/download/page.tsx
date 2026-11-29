import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Download the MifiTech Android App',
  description: 'Download the official MifiTech Android application for your phone.',
  alternates: { canonical: '/download' },
  robots: { index: true, follow: true },
};

const APK_URL = 'https://expo.dev/artifacts/eas/HDqYQIT1HYh1eV2BLc5TFUBXUofN5XrlHKQqJAMwgAs.apk';

export default function DownloadPage() {
  return (
    <main className="min-h-screen bg-[#f5f1e8] px-5 py-16 text-[#171717] sm:py-24">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-[#555] hover:text-black">← Back to MifiTech</Link>
        <div className="mt-12 rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#647b2d]">Official Android application</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">MifiTech, on your phone.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[#555]">Install the MifiTech Android app and open it from your phone like any other app. This is the native Android APK—not a browser shortcut or a web-app installation.</p>
          <a href={APK_URL} className="mt-8 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#c9f36a] px-7 py-4 text-base font-extrabold text-black transition hover:bg-[#b8e653] sm:w-auto" download>
            Download Android app <span aria-hidden="true">↓</span>
          </a>
          <p className="mt-4 text-sm text-[#777]">Version 1.0.0 · Android · APK installer</p>
          <div className="mt-10 border-t border-black/10 pt-8">
            <h2 className="text-xl font-bold">How to install</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-[#555]">
              <li>Tap the download button above.</li>
              <li>Open the downloaded <strong>MifiTech APK</strong> file.</li>
              <li>If Android asks, allow your browser or file manager to install apps from this source.</li>
              <li>Tap Install, then open MifiTech.</li>
            </ol>
            <p className="mt-6 text-sm leading-6 text-[#777]">For security, only install the MifiTech APK downloaded from this official website.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
