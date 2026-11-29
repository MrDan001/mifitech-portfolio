import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Download the MifiTech Android App',
  description: 'Get the official MifiTech Android app. Download the APK and install it on your Android phone.',
  alternates: { canonical: '/download' },
  robots: { index: true, follow: true },
};

const APK_URL = 'https://bfhgvfe1ot7xijb4.public.blob.vercel-storage.com/android/mifitech-android-v1.0.1.apk';

export default function DownloadPage() {
  return (
    <main className="download-page">
      <div className="download-shell">
        <Link href="/" className="back-link">← Back to MifiTech</Link>

        <section className="download-layout" aria-labelledby="download-title">
          <div className="brand-panel">
            <div className="eyebrow"><span className="status-dot" /> OFFICIAL ANDROID APP</div>
            <div className="app-icon" aria-label="MifiTech app mark">
              <img src="/brand/logo-b-mark.svg" alt="" width={64} height={34} />
            </div>
            <p className="brand-wordmark"><span>Mifi</span>Tech</p>
            <h1 id="download-title">Your digital world. One tap away.</h1>
            <p className="brand-copy">Take MifiTech with you. Access our digital solutions and services from an app installed directly on your Android phone.</p>
            <div className="platform-note"><span className="android-mark">●</span><span><strong>Made for Android</strong><small>Native APK installer · Version 1.0.0</small></span></div>
          </div>

          <div className="download-panel">
            <div className="panel-heading">
              <span className="small-label">GET THE APP</span>
              <span className="version-pill">v1.0.0</span>
            </div>
            <h2>Download MifiTech</h2>
            <p className="panel-copy">Install the official Android application. This is the actual APK—not a browser shortcut or a web-app installation.</p>
            <a className="download-button" href={APK_URL}>
              <span>Download Android app</span><span aria-hidden="true">↓</span>
            </a>
            <p className="file-meta">Android APK <span>·</span> 30 MB <span>·</span> Version 1.0.0</p>

            <div className="install-guide">
              <h3>How to install</h3>
              <ol>
                <li><span>1</span><p>Tap the download button and allow the file to finish downloading.</p></li>
                <li><span>2</span><p>Open the APK from your phone’s Downloads folder.</p></li>
                <li><span>3</span><p>If prompted, allow your browser or file manager to install this app.</p></li>
                <li><span>4</span><p>Tap <strong>Install</strong>, then open MifiTech.</p></li>
              </ol>
            </div>
            <p className="security-note">Only install the APK provided through the official MifiTech website.</p>
          </div>
        </section>
        <p className="page-footer">MifiTech <span>·</span> Websites · Apps · Digital Solutions</p>
      </div>
      <style>{`
        * { box-sizing: border-box; }
        .download-page { min-height: 100vh; padding: 42px 24px 30px; background: #fbf6ee; color: #171819; }
        .download-shell { width: 100%; max-width: 1120px; margin: 0 auto; }
        .back-link { display: inline-flex; color: #45413d; font-size: 14px; font-weight: 700; text-decoration: none; }
        .back-link:hover { color: #d94f25; }
        .download-layout { display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, .98fr); margin-top: 28px; overflow: hidden; border: 1px solid #e6dcd0; border-radius: 30px; background: #fffefa; box-shadow: 0 22px 70px rgba(25,25,20,.08); }
        .brand-panel { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; min-height: 650px; padding: clamp(34px, 5vw, 68px); background: #171819; color: #fffefa; }
        .eyebrow, .small-label { font-size: 11px; font-weight: 800; letter-spacing: .16em; }
        .eyebrow { display: flex; align-items: center; gap: 10px; color: #ff9976; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #e75b35; box-shadow: 0 0 0 5px rgba(231,91,53,.2); }
        .app-icon { display: flex; align-items: center; justify-content: center; width: 104px; height: 104px; margin-top: 56px; border-radius: 28px; background: #fbf6ee; box-shadow: 0 16px 45px rgba(231,91,53,.25); }
        .app-icon img { display: block; width: 62%; height: auto; }
        .brand-wordmark { margin: 25px 0 0; font-size: 23px; font-weight: 800; letter-spacing: -.06em; color: #fffefa; }
        .brand-wordmark span { color: #e75b35; }
        .brand-panel h1 { max-width: 470px; margin: 24px 0 0; font-size: clamp(36px, 4.2vw, 54px); line-height: 1.04; letter-spacing: -.055em; }
        .brand-copy { max-width: 430px; margin: 20px 0 0; color: #c9c2ba; font-size: 16px; line-height: 1.75; }
        .platform-note { display: flex; align-items: center; gap: 13px; margin-top: 42px; padding-top: 23px; border-top: 1px solid rgba(255,255,255,.16); width: 100%; }
        .android-mark { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(231,91,53,.16); color: #e75b35; font-size: 19px; }
        .platform-note strong, .platform-note small { display: block; }
        .platform-note strong { font-size: 13px; }
        .platform-note small { margin-top: 4px; color: #a8a29b; font-size: 12px; }
        .download-panel { padding: clamp(30px, 4.5vw, 58px); }
        .panel-heading { display: flex; align-items: center; justify-content: space-between; }
        .small-label { color: #d94f25; }
        .version-pill { padding: 7px 11px; border-radius: 99px; background: #fde7dd; color: #b4401d; font-size: 12px; font-weight: 800; }
        .download-panel h2 { margin: 22px 0 0; font-size: clamp(29px, 3vw, 38px); line-height: 1.1; letter-spacing: -.045em; }
        .panel-copy { margin: 14px 0 0; color: #68635d; font-size: 15px; line-height: 1.7; }
        .download-button { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; min-height: 60px; margin-top: 26px; padding: 0 22px; border-radius: 14px; background: #e75b35; color: #fffefa; font-size: 15px; font-weight: 850; text-decoration: none; transition: transform .18s ease, background .18s ease; }
        .download-button:hover { transform: translateY(-2px); background: #d94f25; }
        .download-button span:last-child { font-size: 24px; }
        .file-meta { margin: 12px 0 0; color: #68635d; font-size: 12px; }
        .file-meta span { margin: 0 5px; color: #b9b2aa; }
        .install-guide { margin-top: 34px; padding-top: 26px; border-top: 1px solid #e6dcd0; }
        .install-guide h3 { margin: 0; font-size: 18px; }
        .install-guide ol { display: grid; gap: 17px; margin: 20px 0 0; padding: 0; list-style: none; }
        .install-guide li { display: flex; align-items: flex-start; gap: 12px; }
        .install-guide li > span { display: grid; flex: 0 0 27px; place-items: center; width: 27px; height: 27px; border-radius: 50%; background: #fde7dd; color: #b4401d; font-size: 12px; font-weight: 800; }
        .install-guide li p { margin: 2px 0 0; color: #68635d; font-size: 13px; line-height: 1.6; }
        .security-note { margin: 25px 0 0; color: #8a847d; font-size: 11px; line-height: 1.6; }
        .page-footer { margin: 22px 0 0; color: #777; text-align: center; font-size: 12px; }
        .page-footer span { margin: 0 5px; }
        @media (max-width: 760px) {
          .download-page { padding: 25px 15px 22px; }
          .download-layout { grid-template-columns: 1fr; margin-top: 22px; border-radius: 23px; }
          .brand-panel { min-height: auto; padding: 34px 27px 32px; }
          .app-icon { width: 76px; height: 76px; margin-top: 31px; border-radius: 21px; }
          .brand-wordmark { margin-top: 18px; font-size: 20px; }
          .brand-panel h1 { margin-top: 18px; font-size: 37px; }
          .brand-copy { margin-top: 13px; font-size: 14px; }
          .platform-note { margin-top: 26px; padding-top: 18px; }
          .download-panel { padding: 30px 25px 32px; }
          .download-panel h2 { font-size: 30px; }
        }
        @media (prefers-reduced-motion: reduce) { .download-button { transition: none; } .download-button:hover { transform: none; } }
      `}</style>
    </main>
  );
}
