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
    <main style={{ minHeight: '100vh', background: '#f5f1e8', color: '#171717', padding: '64px 20px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <Link href="/" style={{ color: '#555', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>← Back to MifiTech</Link>
        <section style={{ marginTop: 48, background: '#fff', border: '1px solid rgba(0,0,0,.1)', borderRadius: 28, padding: 'clamp(28px, 6vw, 56px)', boxShadow: '0 18px 55px rgba(0,0,0,.06)' }}>
          <p style={{ color: '#647b2d', fontSize: 12, fontWeight: 800, letterSpacing: '.2em', textTransform: 'uppercase' }}>Official Android application</p>
          <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(38px, 7vw, 58px)', lineHeight: 1.04, letterSpacing: '-.045em' }}>MifiTech, on your phone.</h1>
          <p style={{ maxWidth: 580, marginTop: 22, color: '#555', fontSize: 18, lineHeight: 1.7 }}>Install the MifiTech Android app and open it from your phone like any other app. This is the native Android APK—not a browser shortcut or a web-app installation.</p>
          <a href={APK_URL} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: '100%', maxWidth: 340, minHeight: 58, marginTop: 30, padding: '14px 24px', borderRadius: 999, background: '#c9f36a', color: '#111', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }} download>
            Download Android app ↓
          </a>
          <p style={{ marginTop: 14, color: '#777', fontSize: 13 }}>Version 1.0.0 · Android · APK installer</p>
          <div style={{ marginTop: 36, borderTop: '1px solid rgba(0,0,0,.1)', paddingTop: 28 }}>
            <h2 style={{ margin: 0, fontSize: 22 }}>How to install</h2>
            <ol style={{ marginTop: 16, paddingLeft: 22, color: '#555', lineHeight: 1.9 }}>
              <li>Tap the download button above.</li>
              <li>Open the downloaded MifiTech APK file.</li>
              <li>If Android asks, allow your browser or file manager to install apps from this source.</li>
              <li>Tap Install, then open MifiTech.</li>
            </ol>
            <p style={{ marginTop: 22, color: '#777', fontSize: 13, lineHeight: 1.7 }}>For security, only install the MifiTech APK downloaded from this official website.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
