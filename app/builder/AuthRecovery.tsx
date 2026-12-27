// Path: app/builder/AuthRecovery.tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './builder.module.css';

type Token = { tokenHash?: string; accessToken?: string };

/** "Forgot password" request form and "choose a new password" form, sharing the sign-in card styling. */
export default function AuthRecovery({ mode }: { mode: 'forgot' | 'reset' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState<Token | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (mode !== 'reset') return;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search);
    const accessToken = hash.get('type') === 'recovery' ? hash.get('access_token') || '' : '';
    const tokenHash = query.get('type') === 'recovery' ? query.get('token_hash') || '' : '';
    if (accessToken) setToken({ accessToken });
    else if (tokenHash) setToken({ tokenHash });
    // Remove the one-time secret from the address bar and history straight away.
    if (window.location.hash || query.has('token_hash')) window.history.replaceState(null, '', window.location.pathname);
    setChecked(true);
  }, [mode]);

  async function requestLink(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const r = await fetch('/api/builder/auth/forgot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMessage(d.error || 'Something went wrong. Please try again.'); return; }
      setSent(true); setMessage(d.message || '');
    } catch { setMessage('We could not reach the server. Check your connection and try again.'); }
    finally { setBusy(false); }
  }

  async function saveNewPassword(e: React.FormEvent) {
    e.preventDefault(); setMessage('');
    if (password.length < 8) { setMessage('Use at least 8 characters.'); return; }
    if (password !== confirm) { setMessage('The two passwords do not match.'); return; }
    if (!token) return;
    setBusy(true);
    try {
      const r = await fetch('/api/builder/auth/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password, ...token }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMessage(d.error || 'Could not update your password.'); return; }
      window.location.href = '/builder/login?reset=1';
    } catch { setMessage('We could not reach the server. Check your connection and try again.'); }
    finally { setBusy(false); }
  }

  const eye = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{show && <path d="m4 4 16 16" />}</svg>;

  return (
    <main className={styles.auth}>
      <Link href="/website-builder" className={styles.brand}>Mifi<span>Tech</span> <small>WEBSITE BUILDER</small></Link>
      <section className={styles.authCard}>
        <p className={styles.eyebrow}>ACCOUNT RECOVERY</p>
        {mode === 'forgot' && (<>
          <h1>Reset your password</h1>
          <p>Enter the email you signed up with and we will send you a link to choose a new password.</p>
          {!sent && <form onSubmit={requestLink}>
            <label>Email address<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <button disabled={busy}>{busy ? 'Please wait…' : 'Send reset link'}</button>
          </form>}
          {message && <p className={styles.message} role="status">{message}</p>}
          <p className={styles.switch}><Link href="/builder/login">Back to sign in</Link></p>
        </>)}
        {mode === 'reset' && (<>
          <h1>Choose a new password</h1>
          {!checked && <p>Checking your link…</p>}
          {checked && !token && (<>
            <p>This reset link is invalid or has expired. Reset links work once and only for a short time.</p>
            <p className={styles.switch}><Link href="/builder/forgot-password">Request a new link</Link></p>
          </>)}
          {checked && token && (<>
            <p>Use at least 8 characters. You will sign in with it straight after.</p>
            <form onSubmit={saveNewPassword}>
              <label>New password<span className={styles.passwordField}>
                <input type={show ? 'text' : 'password'} minLength={8} maxLength={72} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button className={styles.passwordToggle} type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>{eye}</button>
              </span></label>
              <label>Confirm new password<input type={show ? 'text' : 'password'} minLength={8} maxLength={72} required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
              <button disabled={busy}>{busy ? 'Please wait…' : 'Update password'}</button>
            </form>
            {message && <p className={styles.message} role="alert">{message}</p>}
          </>)}
        </>)}
      </section>
    </main>
  );
}
