// Path: app/download/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Download the MifiTech Android App',
  description: 'Get the official MifiTech Android app. Download the APK and install it on your Android phone.',
  alternates: { canonical: '/download' },
  robots: { index: true, follow: true },
};

const APK_URL = '/mifitech.apk';
const APP_VERSION = '1.0.3';
const APK_SIZE = '29.5 MB';

const steps = [
  { title: 'Download', text: 'Tap the button and let the file finish downloading.' },
  { title: 'Open the file', text: 'Find MifiTech.apk in your Downloads folder and tap it.' },
  { title: 'Allow the install', text: 'If Android asks, let your browser or file manager install apps.' },
  { title: 'Install and open', text: 'Tap Install, then open MifiTech from your home screen.' },
];

const faqs = [
  {
    q: 'Why does Android show a warning?',
    a: 'Android shows this for any app installed outside the Play Store. The file comes straight from mifitech.top, so you can continue.',
  },
  {
    q: 'Which phones does it work on?',
    a: 'Android 7.0 or newer, on both 64-bit and 32-bit phones. There is no iPhone version yet.',
  },
  {
    q: 'What does the app do?',
    a: 'It opens the full MifiTech site inside an app, so our services, demos and contact options are one tap from your home screen.',
  },
];

export default function DownloadPage() {
  return (
    <main className="dl">
      <div className="dl-wrap">
        <Link href="/" className="dl-back">Back to MifiTech</Link>

        <section className="dl-hero" aria-labelledby="dl-title">
          <div className="dl-copy">
            <div className="dl-icon">
              <img src="/brand/logo-b-mark.svg" alt="" width={56} height={30} />
            </div>
            <h1 id="dl-title">MifiTech, on your phone.</h1>
            <p className="dl-lead">
              The official Android app for MifiTech. Browse our services, try the website demos and message us from your home screen.
            </p>

            <a className="dl-button" href={APK_URL} download>Download for Android</a>

            <dl className="dl-facts">
              <div><dt>Version</dt><dd>{APP_VERSION}</dd></div>
              <div><dt>Size</dt><dd>{APK_SIZE}</dd></div>
              <div><dt>Needs</dt><dd>Android 7.0+</dd></div>
            </dl>
          </div>

          <div className="dl-stage" aria-hidden="true">
            <div className="dl-phone">
              <div className="dl-status"><span>9:41</span><i /></div>
              <img src="/brand/app-preview.jpg" alt="" width={390} height={780} />
            </div>
            <div className="dl-qr">
              <img src="/brand/download-qr.svg" alt="" width={84} height={84} />
              <p>Scan to get the app on your phone</p>
            </div>
          </div>
        </section>

        <section className="dl-section" aria-labelledby="dl-install">
          <h2 id="dl-install">Install in four steps</h2>
          <ol className="dl-steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="dl-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="dl-section dl-faq" aria-labelledby="dl-faq-title">
          <h2 id="dl-faq-title">Before you install</h2>
          <div>
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="dl-foot">Only install the APK from mifitech.top.</p>
      </div>

      <style>{`
        .dl, .dl * { box-sizing: border-box; }
        .dl { flex: 1 0 auto; min-height: 0; padding: 36px 24px 40px; background: #fbf6ee; color: #171819; }
        .dl-wrap { width: 100%; max-width: 1120px; margin: 0 auto; }
        .dl-back { display: inline-block; color: #45413d; font-size: 14px; font-weight: 700; text-decoration: none; }
        .dl-back:hover { color: #c94a2b; }

        .dl-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 56px; align-items: center; margin-top: 28px; }
        .dl-copy { padding: 8px 0; }
        .dl-icon { display: grid; place-items: center; width: 84px; height: 84px; border-radius: 24px; background: #fffefa; border: 1px solid #e6dcd0; box-shadow: 0 10px 30px rgba(231,91,53,.14); }
        .dl-icon img { display: block; width: 58%; height: auto; }
        .dl .dl-copy h1 { margin: 30px 0 0; max-width: 11ch; font-size: clamp(44px, 6vw, 76px); line-height: .98; letter-spacing: -.055em; color: #171819; }
        .dl-lead { max-width: 440px; margin: 22px 0 0; color: #68635d; font-size: 17px; line-height: 1.7; }
        .dl-button { display: inline-flex; align-items: center; justify-content: center; min-height: 58px; margin-top: 32px; padding: 0 34px; border-radius: 16px; background: #e75b35; color: #fffefa; font-size: 16px; font-weight: 800; text-decoration: none; transition: background .18s ease, transform .18s ease; }
        .dl-button:hover { background: #c94a2b; transform: translateY(-2px); }
        .dl-button:focus-visible, .dl-back:focus-visible, .dl details summary:focus-visible { outline: 3px solid #171819; outline-offset: 3px; }
        .dl-facts { display: flex; flex-wrap: wrap; gap: 0; margin: 30px 0 0; padding: 0; }
        .dl-facts div { padding: 0 24px; border-left: 1px solid #e6dcd0; }
        .dl-facts div:first-child { padding-left: 0; border-left: 0; }
        .dl-facts dt { color: #68635d; font-size: 13px; }
        .dl-facts dd { margin: 3px 0 0; font-size: 17px; font-weight: 800; }

        .dl-stage { position: relative; display: grid; place-items: center; min-height: 600px; border-radius: 36px; background: #e75b35; overflow: hidden; }
        .dl-stage::before { content: ''; position: absolute; left: 50%; top: 58%; width: 130%; aspect-ratio: 1; border-radius: 50%; background: #ee7a56; transform: translate(-50%, 0); }
        .dl-phone { position: relative; width: 262px; padding: 9px; border-radius: 42px; background: #171819; box-shadow: 0 30px 60px rgba(23,24,25,.35); transform: rotate(4deg); margin-top: 56px; margin-bottom: -70px; }
        .dl-phone img { display: block; width: 100%; height: auto; border-radius: 0 0 33px 33px; }
        .dl-status { display: flex; align-items: center; justify-content: space-between; height: 26px; padding: 0 18px; border-radius: 33px 33px 0 0; background: #fbf6ee; color: #171819; font-size: 11px; font-weight: 700; }
        .dl-status i { width: 30px; height: 9px; border-radius: 3px; background: #171819; opacity: .75; }
        .dl-qr { position: absolute; left: 24px; bottom: 24px; display: flex; align-items: center; gap: 14px; max-width: 250px; padding: 14px; border-radius: 20px; background: #fffefa; box-shadow: 0 14px 34px rgba(23,24,25,.2); }
        .dl-qr img { flex: none; width: 84px; height: 84px; }
        .dl-qr p { margin: 0; color: #45413d; font-size: 13px; line-height: 1.45; font-weight: 700; }

        .dl-section { margin-top: 72px; }
        .dl .dl-section h2 { margin: 0; font-size: clamp(28px, 3.4vw, 38px); line-height: 1.1; letter-spacing: -.045em; }
        .dl-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px; margin: 30px 0 0; padding: 0; list-style: none; }
        .dl-steps li { position: relative; padding-top: 22px; border-top: 2px solid #171819; }
        .dl-num { display: grid; place-items: center; width: 30px; height: 30px; margin-bottom: 14px; border-radius: 50%; background: #e75b35; color: #fffefa; font-size: 14px; font-weight: 800; }
        .dl .dl-steps h3 { margin: 0; font-size: 18px; letter-spacing: -.02em; }
        .dl-steps p { margin: 8px 0 0; color: #68635d; font-size: 15px; line-height: 1.6; }

        .dl-faq { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: 56px; align-items: start; }
        .dl details { padding: 20px 0; border-top: 1px solid #e6dcd0; }
        .dl details:last-child { border-bottom: 1px solid #e6dcd0; }
        .dl summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; cursor: pointer; list-style: none; font-size: 17px; font-weight: 800; }
        .dl summary::-webkit-details-marker { display: none; }
        .dl summary::after { content: '+'; flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #f3e9dd; color: #c94a2b; font-size: 18px; line-height: 1; }
        .dl details[open] summary::after { content: '\\2212'; background: #e75b35; color: #fffefa; }
        .dl details p { max-width: 560px; margin: 12px 0 0; color: #68635d; font-size: 15px; line-height: 1.7; }
        .dl-foot { margin: 56px 0 0; color: #68635d; font-size: 13px; line-height: 1.6; }

        @media (max-width: 900px) {
          .dl-hero { grid-template-columns: 1fr; gap: 36px; }
          .dl-qr { display: none; }
          .dl-stage { min-height: 520px; }
          .dl-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .dl-faq { grid-template-columns: 1fr; gap: 24px; }
        }
        @media (max-width: 560px) {
          .dl { padding: 22px 16px 32px; }
          .dl-icon { width: 68px; height: 68px; border-radius: 20px; }
          .dl .dl-copy h1 { margin-top: 22px; font-size: 44px; }
          .dl-lead { font-size: 16px; }
          .dl-button { width: 100%; }
          .dl-facts div { padding: 0 16px; }
          .dl-stage { min-height: 470px; border-radius: 28px; }
          .dl-phone { width: 232px; }
          .dl-section { margin-top: 52px; }
          .dl-steps { grid-template-columns: 1fr; gap: 22px; }
        }
        @media (prefers-reduced-motion: reduce) { .dl-button { transition: none; } .dl-button:hover { transform: none; } }
      `}</style>
    </main>
  );
}
