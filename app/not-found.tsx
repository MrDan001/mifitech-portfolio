// Path: app/not-found.tsx
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you are looking for could not be found. Return to the MifiTech homepage.',
  robots: { index: false, follow: true },
};

// The site header and footer come from app/layout.tsx, so this page only renders its own content.
export default function NotFound() {
  return (
    <main className="mf-not-found">
      <div className="mf-not-found-inner">
        <Link href="/" className="mf-not-found-brand" aria-label="MifiTech home">
          <img src="/brand/logo-b-mark-on-dark.svg" alt="" width={46} height={25} /><span><span className="mf-not-found-mifi">Mifi</span>Tech<span className="mf-not-found-dot">.</span></span>
        </Link>
        <div className="mf-not-found-number" aria-hidden="true">404</div>
        <p className="mf-not-found-kicker">PAGE NOT FOUND</p>
        <h1>This page took a wrong turn.</h1>
        <p className="mf-not-found-copy">The address may be incorrect, or the page may have moved. Let’s get you back to the right place.</p>
        <Link href="/" className="mf-not-found-home">Back to MifiTech home <span aria-hidden="true">→</span></Link>
        <p className="mf-not-found-foot">Need something specific? Start again from the homepage.</p>
      </div>

      <style>{`
        .mf-not-found{flex:1 0 auto;min-height:70svh;display:grid;place-items:center;padding:32px 22px;background:#171819;color:#fffefa;font-family:Arial,Helvetica,sans-serif}
        .mf-not-found-inner{width:min(100%,760px);padding:clamp(30px,7vw,76px);border:1px solid #3a3b3d;border-radius:18px;background:radial-gradient(ellipse at 50% 0%,#2c2d2f 0,transparent 54%),#1f2022;display:flex;flex-direction:column;align-items:center;text-align:center}
        .mf-not-found-brand{display:inline-flex;align-items:center;justify-content:center;gap:11px;color:#fffefa;text-decoration:none;font-size:22px;font-weight:800;letter-spacing:-1px}
        .mf-not-found-dot{color:#e75b35}.mf-not-found-mifi{color:#e75b35}
        .mf-not-found-number{margin:clamp(38px,7vw,64px) 0 12px;color:#e75b35;font-size:clamp(88px,17vw,156px);font-weight:800;line-height:.82;letter-spacing:-.09em}
        .mf-not-found-kicker{margin:18px 0 14px;color:#ff9976;font-size:11px;font-weight:800;letter-spacing:2px}
        .mf-not-found h1{max-width:620px;margin:0 auto;color:#fffefa;font-size:clamp(38px,7vw,70px);line-height:1;letter-spacing:-3.5px}
        .mf-not-found-copy{max-width:500px;margin:22px auto 30px;color:#b3aca4;font-size:16px;line-height:1.8}
        .mf-not-found-home{display:inline-flex;align-items:center;justify-content:center;gap:24px;padding:15px 19px;border-radius:7px;background:#e75b35;color:#fffefa;text-decoration:none;font-size:14px;font-weight:800;transition:transform .2s ease,background .2s ease}
        .mf-not-found-home:hover{background:#d94f25;transform:translateY(-2px)}
        .mf-not-found-foot{margin:42px 0 0;color:#9a948d;font-size:12px;line-height:1.6}
        @media(max-width:560px){.mf-not-found{padding:28px 16px}.mf-not-found-inner{padding:34px 22px}.mf-not-found h1{letter-spacing:-2px}.mf-not-found-copy{font-size:14px}.mf-not-found-foot{margin-top:34px}}
        @media(prefers-reduced-motion:reduce){.mf-not-found-home{transition:none}}
      `}</style>
    </main>
  );
}
