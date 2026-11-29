import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Download the MifiTech Android App',
  description: 'Get the official MifiTech Android app. Download the APK and install it on your Android phone.',
  alternates: { canonical: '/download' },
  robots: { index: true, follow: true },
};

const APK_URL = 'https://bfhgvfe1ot7xijb4.public.blob.vercel-storage.com/android/mifitech-android-v1.0.0.apk';

export default function DownloadPage() {
  return (
    <main className="download-page">
      <div className="download-shell">
        <Link href="/" className="back-link">← Back to MifiTech</Link>

        <section className="download-layout" aria-labelledby="download-title">
          <div className="brand-panel">
            <div className="eyebrow"><span className="status-dot" /> OFFICIAL ANDROID APP</div>
            <div className="app-icon" aria-label="MifiTech app mark">
              <span className="icon-m">M</span><span className="icon-dot">.</span>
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
            <p className="file-meta">Android APK <span>·</span> 66 MB <span>·</span> Version 1.0.0</p>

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
        .download-page { min-height: 100vh; padding: 42px 24px 30px; background: #f5f1e8; color: #171717; }
        .download-shell { width: 100%; max-width: 1120px; margin: 0 auto; }
        .back-link { display: inline-flex; color: #454545; font-size: 14px; font-weight: 700; text-decoration: none; }
        .back-link:hover { color: #647b2d; }
        .download-layout { display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, .98fr); margin-top: 28px; overflow: hidden; border: 1px solid rgba(0,0,0,.09); border-radius: 30px; background: #fff; box-shadow: 0 22px 70px rgba(25,25,20,.08); }
        .brand-panel { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; min-height: 650px; padding: clamp(34px, 5vw, 68px); background: #171717; color: #fff; }
        .eyebrow, .small-label { font-size: 11px; font-weight: 800; letter-spacing: .16em; }
        .eyebrow { display: flex; align-items: center; gap: 10px; color: #d9e7bd; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #c9f36a; box-shadow: 0 0 0 5px rgba(201,243,106,.12); }
        .app-icon { display: flex; align-items: center; justify-content: center; width: 104px; height: 104px; margin-top: 56px; border-radius: 28px; background: #c9f36a; color: #171717; font-size: 59px; font-weight: 900; letter-spacing: -.09em; box-shadow: 0 16px 45px rgba(201,243,106,.15); }
        .icon-dot { color: #647b2d; }
        .brand-wordmark { margin: 25px 0 0; font-size: 23px; font-weight: 800; letter-spacing: -.06em; }
        .brand-wordmark span { color: #c9f36a; }
        .brand-panel h1 { max-width: 470px; margin: 24px 0 0; font-size: clamp(36px, 4.2vw, 54px); line-height: 1.04; letter-spacing: -.055em; }
        .brand-copy { max-width: 430px; margin: 20px 0 0; color: #c3c3c3; font-size: 16px; line-height: 1.75; }
        .platform-note { display: flex; align-items: center; gap: 13px; margin-top: 42px; padding-top: 23px; border-top: 1px solid rgba(255,255,255,.16); width: 100%; }
        .android-mark { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(201,243,106,.14); color: #c9f36a; font-size: 19px; }
        .platform-note strong, .platform-note small { display: block; }
        .platform-note strong { font-size: 13px; }
        .platform-note small { margin-top: 4px; color: #aaa; font-size: 12px; }
        .download-panel { padding: clamp(30px, 4.5vw, 58px); }
        .panel-heading { display: flex; align-items: center; justify-content: space-between; }
        .small-label { color: #647b2d; }
        .version-pill { padding: 7px 11px; border-radius: 99px; background: #f1f5e9; color: #4c6122; font-size: 12px; font-weight: 800; }
        .download-panel h2 { margin: 22px 0 0; font-size: clamp(29px, 3vw, 38px); line-height: 1.1; letter-spacing: -.045em; }
        .panel-copy { margin: 14px 0 0; color: #626262; font-size: 15px; line-height: 1.7; }
        .download-button { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; min-height: 60px; margin-top: 26px; padding: 0 22px; border-radius: 14px; background: #c9f36a; color: #171717; font-size: 15px; font-weight: 850; text-decoration: none; transition: transform .18s ease, background .18s ease; }
        .download-button:hover { transform: translateY(-2px); background: #bce85a; }
        .download-button span:last-child { font-size: 24px; }
        .file-meta { margin: 12px 0 0; color: #777; font-size: 12px; }
        .file-meta span { margin: 0 5px; color: #aaa; }
        .install-guide { margin-top: 34px; padding-top: 26px; border-top: 1px solid #ececec; }
        .install-guide h3 { margin: 0; font-size: 18px; }
        .install-guide ol { display: grid; gap: 17px; margin: 20px 0 0; padding: 0; list-style: none; }
        .install-guide li { display: flex; align-items: flex-start; gap: 12px; }
        .install-guide li > span { display: grid; flex: 0 0 27px; place-items: center; width: 27px; height: 27px; border-radius: 50%; background: #f1f5e9; color: #4c6122; font-size: 12px; font-weight: 800; }
        .install-guide li p { margin: 2px 0 0; color: #5d5d5d; font-size: 13px; line-height: 1.6; }
        .security-note { margin: 25px 0 0; color: #888; font-size: 11px; line-height: 1.6; }
        .page-footer { margin: 22px 0 0; color: #777; text-align: center; font-size: 12px; }
        .page-footer span { margin: 0 5px; }
        @media (max-width: 760px) {
          .download-page { padding: 25px 15px 22px; }
          .download-layout { grid-template-columns: 1fr; margin-top: 22px; border-radius: 23px; }
          .brand-panel { min-height: auto; padding: 34px 27px 32px; }
          .app-icon { width: 76px; height: 76px; margin-top: 31px; border-radius: 21px; font-size: 44px; }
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
