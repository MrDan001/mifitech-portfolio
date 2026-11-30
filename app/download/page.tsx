import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Download the MifiTech Android App',
  description: 'Download the official MifiTech Android app and take our digital solutions with you.',
  alternates: { canonical: '/download' },
  robots: { index: true, follow: true },
};

const APK_URL = '/mifitech.apk';

export default function DownloadPage() {
  return (
    <main className="download-page">
      <div className="download-shell">
        <header className="download-topbar">
          <Link href="/" className="download-brand" aria-label="MifiTech home">
            <img src="/brand/logo-b-mark.svg" alt="" width="42" height="42" />
            <span><strong><i>Mifi</i>Tech.</strong><small>Websites · Apps · Digital Solutions</small></span>
          </Link>
          <Link href="/" className="back-link">Back to website <span aria-hidden="true">↗</span></Link>
        </header>

        <section className="download-hero" aria-labelledby="download-title">
          <div className="hero-copy">
            <span className="eyebrow"><span className="live-dot" /> THE OFFICIAL MIFITECH APP</span>
            <h1 id="download-title">Your MifiTech.<br /><em>Wherever you go.</em></h1>
            <p>Our digital world, now closer. Get the MifiTech Android app for a smoother way to reach our work, services and digital experiences.</p>
            <div className="hero-actions">
              <a className="primary-download" href={APK_URL}><span className="download-symbol" aria-hidden="true">↓</span><span><strong>Download for Android</strong><small>APK installer · Version 1.0.2</small></span><span className="action-arrow" aria-hidden="true">↗</span></a>
            </div>
            <div className="trust-row"><span>✓ Official MifiTech release</span><span>·</span><span>Android compatible</span></div>
          </div>
          <div className="hero-art" aria-label="MifiTech app preview">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="glow" />
            <div className="phone">
              <div className="phone-top"><span /><span /></div>
              <div className="phone-screen">
                <div className="screen-brand"><img src="/brand/logo-b-mark.svg" alt="" /><span><b>Mifi</b>Tech</span></div>
                <div className="screen-greeting">DIGITAL, MADE SIMPLE</div>
                <div className="screen-headline">Ideas into<br /><i>experiences.</i></div>
                <div className="screen-card"><div className="screen-card-mark">M.</div><div><b>Built around you</b><small>Websites · Apps · Solutions</small></div><span>↗</span></div>
                <div className="screen-lines"><i /><i /><i /></div>
                <div className="screen-button">Explore MifiTech <span>→</span></div>
              </div>
            </div>
            <div className="floating-chip chip-top"><span>✦</span> Made for everyday</div>
            <div className="floating-chip chip-bottom"><span className="chip-check">✓</span> Official Android app</div>
          </div>
        </section>

        <section className="download-details" aria-label="Download details">
          <div className="detail-heading"><span className="section-kicker">GET STARTED</span><h2>Up and running in minutes.</h2><p>Everything you need to install the official app safely.</p></div>
          <div className="detail-grid">
            <article className="detail-card file-card"><span className="card-icon">↓</span><div><small>YOUR DOWNLOAD</small><h3>MifiTech for Android</h3><p>APK file <b>·</b> 29.5 MB <b>·</b> v1.0.2</p></div><a href={APK_URL} aria-label="Download MifiTech APK">Download <span>↗</span></a></article>
            <article className="detail-card"><span className="step-number">01</span><h3>Download the file</h3><p>Tap the download button and wait for the APK to finish downloading.</p></article>
            <article className="detail-card"><span className="step-number">02</span><h3>Open the APK</h3><p>Find <b>mifitech.apk</b> in your phone’s Downloads folder and open it.</p></article>
            <article className="detail-card"><span className="step-number">03</span><h3>Install and enjoy</h3><p>If Android asks, allow installs from your browser or file manager, then tap Install.</p></article>
          </div>
          <p className="security-line"><span>◈</span> For your safety, only install the APK downloaded from <strong>mifitech.top</strong>.</p>
        </section>

        <footer className="download-footer"><span>© {new Date().getFullYear()} MifiTech</span><span>Websites · Apps · Digital Solutions</span><Link href="/">Visit mifitech.top ↗</Link></footer>
      </div>
      <style>{`
        .download-page{min-height:100vh;background:#fbf6ee;color:#171512;padding:26px 5vw 22px;overflow:hidden}
        .download-shell{max-width:1160px;margin:0 auto}
        .download-topbar{display:flex;align-items:center;justify-content:space-between;gap:20px}
        .download-brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:inherit}
        .download-brand img{width:42px;height:42px}
        .download-brand strong{display:block;font-size:20px;letter-spacing:-1px}.download-brand strong i{font-style:normal;color:#e87535}
        .download-brand small{display:block;margin-top:2px;color:#827a70;font-size:10px;letter-spacing:.1px}
        .back-link{color:#5e574f;text-decoration:none;font-size:13px;font-weight:700}.back-link span{margin-left:7px;color:#e87535}
        .download-hero{position:relative;display:grid;grid-template-columns:1.02fr .98fr;align-items:center;min-height:540px;margin-top:28px;padding:58px 7%;border-radius:30px;background:#171512;color:#fffaf2;overflow:hidden}
        .hero-copy{position:relative;z-index:2;max-width:510px}
        .eyebrow,.section-kicker{font-size:10px;font-weight:850;letter-spacing:2px}
        .eyebrow{display:inline-flex;align-items:center;gap:10px;color:#f5a27e}
        .live-dot{width:7px;height:7px;border-radius:50%;background:#e87535;box-shadow:0 0 0 5px #e8753528}
        .hero-copy h1{margin:25px 0 0;font-size:clamp(42px,5.4vw,68px);line-height:.99;letter-spacing:-4px;font-weight:850}
        .hero-copy h1 em{font-style:normal;color:#f18a5c}
        .hero-copy>p{max-width:450px;margin:22px 0 0;color:#c6bfb5;font-size:15px;line-height:1.8}
        .hero-actions{margin-top:30px}
        .primary-download{display:inline-flex;align-items:center;gap:14px;min-width:270px;padding:13px 16px;border-radius:14px;background:#e87535;color:#fff;text-decoration:none;box-shadow:0 12px 35px #e8753530;transition:transform .2s,background .2s}
        .primary-download:hover{transform:translateY(-2px);background:#f0834c}
        .download-symbol{display:grid;place-items:center;width:42px;height:42px;border-radius:11px;background:#ffffff20;font-size:24px}
        .primary-download strong,.primary-download small{display:block}.primary-download strong{font-size:13px}.primary-download small{margin-top:4px;color:#ffe0d0;font-size:10px}
        .action-arrow{margin-left:auto;font-size:19px}
        .trust-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:19px;color:#a9a197;font-size:10px}
        .trust-row span:first-child{color:#ded6cb}
        .hero-art{position:relative;display:flex;align-items:center;justify-content:center;min-height:430px}
        .glow{position:absolute;width:330px;height:330px;border-radius:50%;background:#e8753528;filter:blur(35px)}
        .orbit{position:absolute;border:1px solid #ffffff18;border-radius:50%;transform:rotate(-24deg)}
        .orbit-one{width:390px;height:240px}.orbit-two{width:300px;height:400px;transform:rotate(38deg)}
        .phone{position:relative;z-index:1;width:218px;height:390px;padding:9px;border:2px solid #71685e;border-radius:34px;background:#0d0c0a;box-shadow:0 30px 80px #0008;transform:rotate(7deg)}
        .phone-top{height:17px;display:flex;justify-content:center;align-items:center;gap:5px}.phone-top span:first-child{width:38px;height:5px;border-radius:8px;background:#34312d}.phone-top span:last-child{width:5px;height:5px;border-radius:50%;background:#34312d}
        .phone-screen{height:calc(100% - 17px);padding:19px 14px;border-radius:25px;background:#fbf6ee;color:#171512;overflow:hidden}
        .screen-brand{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:800}.screen-brand img{width:23px;height:23px}.screen-brand b{color:#e87535}
        .screen-greeting{margin-top:34px;color:#b76a46;font-size:7px;font-weight:900;letter-spacing:1.5px}
        .screen-headline{margin-top:10px;font-size:29px;font-weight:850;line-height:1.02;letter-spacing:-1.5px}.screen-headline i{color:#e87535;font-style:normal}
        .screen-card{display:flex;align-items:center;gap:8px;margin-top:23px;padding:11px 9px;border:1px solid #e9ded1;border-radius:12px;background:#fffdf9}
        .screen-card-mark{display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:#171512;color:#f18a5c;font-weight:900}
        .screen-card b,.screen-card small{display:block}.screen-card b{font-size:8px}.screen-card small{margin-top:4px;color:#81796f;font-size:6px}.screen-card>span{margin-left:auto;color:#e87535}
        .screen-lines{display:grid;gap:7px;margin-top:24px}.screen-lines i{height:6px;border-radius:8px;background:#e8dfd4}.screen-lines i:nth-child(1){width:100%}.screen-lines i:nth-child(2){width:78%}.screen-lines i:nth-child(3){width:89%}
        .screen-button{display:flex;justify-content:space-between;margin-top:23px;padding:12px;border-radius:9px;background:#171512;color:#fff;font-size:8px;font-weight:800}.screen-button span{color:#f18a5c}
        .floating-chip{position:absolute;z-index:2;display:flex;align-items:center;gap:8px;padding:11px 14px;border:1px solid #ffffff20;border-radius:12px;background:#29251f;color:#f7eee3;font-size:10px;box-shadow:0 10px 30px #0003}
        .chip-top{top:78px;right:0}.chip-top span{color:#f18a5c;font-size:15px}.chip-bottom{bottom:66px;left:-2px}.chip-check{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#e87535;color:#fff}
        .download-details{padding:64px 0 42px}
        .detail-heading{text-align:center}.section-kicker{color:#d86636}.detail-heading h2{margin:12px 0 0;font-size:clamp(28px,3.5vw,40px);letter-spacing:-1.8px}.detail-heading>p{margin:9px 0 0;color:#777067;font-size:14px}
        .detail-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-top:30px}
        .detail-card{min-height:190px;padding:23px;border:1px solid #e8ded2;border-radius:18px;background:#fffdf9}
        .file-card{grid-column:1/-1;display:flex;align-items:center;gap:17px;min-height:auto;padding:19px 22px}
        .card-icon{display:grid;place-items:center;flex:0 0 45px;height:45px;border-radius:13px;background:#fce8dd;color:#d65f2f;font-size:24px}
        .file-card small{color:#c35b31;font-size:9px;font-weight:900;letter-spacing:1.4px}.file-card h3{margin:5px 0 0;font-size:16px}.file-card p{margin:5px 0 0;color:#81796f;font-size:11px}.file-card p b{padding:0 4px;color:#c7bbae}
        .file-card>a{margin-left:auto;padding:12px 17px;border-radius:10px;background:#171512;color:#fff;text-decoration:none;font-size:11px;font-weight:800;white-space:nowrap}.file-card>a span{margin-left:8px;color:#f18a5c}
        .step-number{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#fce8dd;color:#d65f2f;font-size:11px;font-weight:900}
        .detail-card h3{margin:18px 0 0;font-size:15px;letter-spacing:-.3px}.detail-card p{margin:9px 0 0;color:#777067;font-size:12px;line-height:1.7}
        .security-line{margin:22px 0 0;text-align:center;color:#777067;font-size:11px}.security-line span{margin-right:7px;color:#d86636}.security-line strong{color:#39332d}
        .download-footer{display:flex;justify-content:space-between;gap:16px;padding-top:19px;border-top:1px solid #e5dbcf;color:#827a70;font-size:10px}.download-footer a{color:#514a42;text-decoration:none;font-weight:800}
        @media(max-width:800px){.download-page{padding:19px 15px}.download-hero{grid-template-columns:1fr;padding:39px 27px 20px;min-height:0;border-radius:23px}.hero-copy h1{font-size:clamp(43px,10vw,59px);letter-spacing:-2.8px}.hero-art{min-height:385px;margin-top:6px}.phone{width:194px;height:350px}.chip-top{right:0;top:52px}.chip-bottom{left:0;bottom:44px}.orbit-one{width:320px}.orbit-two{height:340px}.download-details{padding-top:48px}.detail-grid{grid-template-columns:1fr 1fr}.file-card{grid-column:1/-1}}
        @media(max-width:520px){.download-brand img{width:37px;height:37px}.download-brand strong{font-size:18px}.download-brand small{font-size:8px}.back-link{font-size:11px}.download-hero{margin-top:20px;padding:34px 22px 12px}.hero-copy>p{font-size:13px}.primary-download{width:100%;min-width:0}.hero-art{min-height:350px}.phone{width:178px;height:326px}.phone-screen{padding:16px 12px}.screen-headline{font-size:26px}.chip-top{top:44px}.chip-bottom{bottom:35px}.floating-chip{font-size:9px;padding:9px 10px}.detail-grid{grid-template-columns:1fr}.file-card{grid-column:auto;flex-wrap:wrap}.file-card>a{margin-left:62px}.detail-card{min-height:0;padding:20px}.detail-card h3{margin-top:13px}.download-footer{flex-wrap:wrap}.download-footer span:nth-child(2){order:3;width:100%}}
        @media(prefers-reduced-motion:reduce){.primary-download{transition:none}.primary-download:hover{transform:none}}
      `}</style>
    </main>
  );
}
