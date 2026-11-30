// Path: app/admin/Security.tsx
'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Icon, TextField } from './ui';

type Props = { notify: (msg: string, tone?: 'ok' | 'err') => void };

export default function Security({ notify }: Props) {
  const [status, setStatus] = useState<{ source: string; changedAt: string | null } | null>(null);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/admin/security').catch(() => null);
    if (r && r.ok) setStatus(await r.json().catch(() => null));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function change(e: FormEvent) {
    e.preventDefault();
    if (next.length < 12) { notify('Use at least 12 characters for the new password.', 'err'); return; }
    if (next !== again) { notify('The two new passwords do not match.', 'err'); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/admin/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ current, next }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { notify(d.error || 'Could not change the password.', 'err'); return; }
      setCurrent(''); setNext(''); setAgain(''); notify('Password changed. Every other device has been signed out.'); load();
    } catch { notify('Could not reach the server.', 'err'); }
    finally { setBusy(false); }
  }

  async function revoke() {
    if (!window.confirm('Sign out of every device, including phones and other browsers? You will stay signed in here.')) return;
    setRevoking(true);
    try {
      const r = await fetch('/api/admin/sessions/revoke', { method: 'POST' });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { notify(d.error || 'Could not sign out other devices.', 'err'); return; }
      notify('All other devices have been signed out.');
    } catch { notify('Could not reach the server.', 'err'); }
    finally { setRevoking(false); }
  }

  return (
    <div className="ad-stack">
      <section className="ad-card">
        <div className="ad-card-head"><div><h2>Change password</h2>
          <p className="ad-sub">{status?.source === 'database' ? 'Your password was last changed ' + (status.changedAt ? new Date(status.changedAt).toLocaleString() : 'here') + '.' : 'You are still using the password set in your hosting settings. Change it here to manage it from the admin.'}</p></div></div>
        <form className="ad-stack" onSubmit={change}>
          <TextField label="Current password" type="password" value={current} onChange={setCurrent} />
          <div className="ad-grid2">
            <TextField label="New password" type="password" value={next} onChange={setNext} hint="At least 12 characters. A few random words is a good choice." />
            <TextField label="Repeat new password" type="password" value={again} onChange={setAgain} />
          </div>
          <div className="ad-row"><button className="ad-btn lime" disabled={busy || !current || !next || !again}>{busy ? 'Saving…' : 'Change password'}</button></div>
        </form>
        <p className="ad-sub" style={{ marginTop: 16 }}>Forgot the new password? Delete the <code>admin_password</code> row from the <code>site_settings</code> table in Supabase, and the password from your hosting settings works again.</p>
      </section>
      <section className="ad-card">
        <div className="ad-card-head"><div><h2>Signed-in devices</h2><p className="ad-sub">Sign-ins last seven days. If you used a shared computer or lost a phone, sign out everywhere else.</p></div>
          <button type="button" className="ad-btn danger" onClick={revoke} disabled={revoking}><Icon n="out" />{revoking ? 'Signing out…' : 'Sign out other devices'}</button></div>
      </section>
    </div>
  );
}
