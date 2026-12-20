// Path: app/admin/login.tsx
'use client';

import { FormEvent, useState } from 'react';
import { Icon } from './ui';

export default function LoginForm() {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) { setError(d.error || 'We could not sign you in. Check your connection and try again.'); return; }
    location.reload();
  }

  return (
    <main className="ad-login">
      <section className="ad-login-art" aria-hidden="true">
        <img src="/brand/logo-b-horizontal-on-dark.svg" alt="" />
        <h2>Run your studio from <em>one place.</em></h2>
        <ul>
          <li><Icon n="check" />Reply to enquiries and track every lead</li>
          <li><Icon n="check" />Send proposals and follow payments</li>
          <li><Icon n="check" />Edit your website without touching code</li>
        </ul>
      </section>
      <section className="ad-login-form">
        <form onSubmit={submit}>
          <div><p className="ad-sub">Private workspace</p><h1>Welcome back</h1></div>
          <label className="ad-field"><span>Admin password</span>
            <span className="ad-pw"><input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" autoFocus /><button type="button" onClick={() => setShow(!show)} aria-pressed={show}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{show && <path d="m4 4 16 16"/>}</svg></button></span>
          </label>
          {error && <p className="ad-err" role="alert">{error}</p>}
          <button className="ad-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <a className="ad-sub" href="/">Back to the website</a>
        </form>
      </section>
    </main>
  );
}