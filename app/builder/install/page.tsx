import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentBuilderUser } from '@/lib/builder-auth';

export const metadata: Metadata = {
  title: 'Continue in the MifiTech Android App',
  description: 'Install the official MifiTech Android app to continue building your website.',
  robots: { index: false, follow: false },
};

export default async function BuilderInstallPage() {
  const user = await currentBuilderUser();
  if (!user) redirect('/builder/login');

  return (
    <main style={{ minHeight: '100vh', background: '#FBF6EE', color: '#171819', padding: '32px 22px 56px', display: 'grid', placeItems: 'center' }}>
      <section style={{ width: '100%', maxWidth: 560, margin: 'auto' }}>
        <Link href="/" style={{ color: '#171819', textDecoration: 'none', fontWeight: 900, letterSpacing: '-.04em', fontSize: 22 }}>
          <span style={{ color: '#E75B35' }}>Mifi</span>Tech
        </Link>
        <div style={{ marginTop: 48, width: 64, height: 64, display: 'grid', placeItems: 'center', borderRadius: 20, background: '#F5E6D9', color: '#C94A2B', fontSize: 30 }} aria-hidden="true">↗</div>
        <p style={{ margin: '28px 0 10px', color: '#C94A2B', fontSize: 12, fontWeight: 900, letterSpacing: '.14em' }}>YOUR WORKSPACE IS READY</p>
        <h1 style={{ margin: 0, maxWidth: 500, fontSize: 'clamp(36px, 8vw, 54px)', lineHeight: 1.02, letterSpacing: '-.055em' }}>Continue building in the MifiTech app.</h1>
        <p style={{ margin: '20px 0 0', color: '#625C55', fontSize: 17, lineHeight: 1.7 }}>
          Install the official Android app to create, edit and publish your website. Your account is already set up.
        </p>
        <a href="/mifitech.apk" download style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 58, marginTop: 30, padding: '0 24px', borderRadius: 14, background: '#E75B35', color: '#FFFFFF', textDecoration: 'none', fontWeight: 900, fontSize: 16 }}>
          Download MifiTech for Android
        </a>
        <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid #E6DCD0' }}>
          <h2 style={{ margin: 0, fontSize: 18, letterSpacing: '-.02em' }}>After installation</h2>
          <ol style={{ margin: '16px 0 0', paddingLeft: 22, color: '#625C55', lineHeight: 1.8 }}>
            <li>Open MifiTech from your phone's home screen.</li>
            <li>Sign in with the same email and password you used on the website.</li>
            <li>Your website-builder dashboard will open inside the app.</li>
          </ol>
        </div>
        <p style={{ marginTop: 26, color: '#81786F', fontSize: 13, lineHeight: 1.6 }}>
          Android only for now. The app and your browser use separate sign-in sessions, so you'll sign in once when you first open the app.
        </p>
      </section>
    </main>
  );
}
