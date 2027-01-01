'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './builder.module.css';

type Rec = { type: string; name: string; value: string; note?: string };
type Info = { plan: 'free' | 'paid'; configured: boolean; domain: { hostname: string; live: boolean; records: Rec[] } | null };

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className={styles.brandingToggle} onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }).catch(() => null); }}>{done ? 'Copied' : 'Copy'}</button>;
}

/** Connect the owner's own domain name to their website. */
export default function DomainPanel({ siteId, slug }: { siteId: string; slug: string }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [host, setHost] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = useCallback(async (quiet = false) => {
    if (!quiet) setMsg('');
    try {
      const r = await fetch('/api/builder/sites/' + siteId + '/domain'); const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not load your domain.');
      setInfo(d);
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not load your domain.'); }
  }, [siteId]);
  useEffect(() => { load(); }, [load]);
  async function call(method: 'POST' | 'DELETE', body?: unknown) {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/builder/sites/' + siteId + '/domain', { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Something went wrong.');
      if (method === 'DELETE') { setInfo((v) => v && { ...v, domain: null }); setHost(''); } else setInfo(d);
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }
  async function check() { setBusy(true); await load(true); setBusy(false); }
  return (
    <section className={styles.brandingPanel}>
      <div><span className={styles.blockType}>YOUR OWN WEB ADDRESS</span><h3>Domain</h3>
        <p>Your website is live at <b>{slug}.mifitech.top</b>. You can also use your own domain, like www.yourbusiness.com.</p></div>
      {msg && <p className={styles.mediaEmpty} role="alert">{msg}</p>}
      {!info && !msg && <p className={styles.mediaEmpty}>Loading…</p>}
      {info && info.plan === 'free' && !info.domain && <div><p>Connecting your own domain is part of the paid plan.</p><Link href="/builder/billing" className={styles.brandingToggle}>See the paid plan</Link></div>}
      {info && info.plan === 'free' && info.domain && <p className={styles.mediaEmpty}>Your paid plan has ended, so {info.domain.hostname} now sends visitors to {slug}.mifitech.top. Renew on the <Link href="/builder/billing">Billing page</Link> and it works again.</p>}
      {info && !info.configured && info.plan === 'paid' && !info.domain && <p className={styles.mediaEmpty}>Custom domains are not switched on yet. Please contact us and we will turn it on.</p>}
      {info && info.plan === 'paid' && info.configured && !info.domain && (
        <form onSubmit={(e) => { e.preventDefault(); if (host.trim()) call('POST', { hostname: host }); }} style={{ display: 'grid', gap: 10 }}>
          <label style={{ display: 'grid', gap: 6, fontWeight: 600 }}>Your domain
            <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="www.yourbusiness.com" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} style={{ minHeight: 48, padding: '0 12px', borderRadius: 10, border: '1px solid #cfc9bb', font: 'inherit' }} /></label>
          <small>You need to have bought the domain already, from any registrar. Using “www.” at the front is the easiest.</small>
          <button type="submit" className={styles.brandingToggle} disabled={busy || !host.trim()}>{busy ? 'Connecting…' : 'Connect domain'}</button>
        </form>
      )}
      {info?.domain && info.domain.live && (
        <div><p><b>Connected.</b> Your website is live at <a href={'https://' + info.domain.hostname} target="_blank" rel="noreferrer">{info.domain.hostname}</a>.</p>
          <button type="button" className={styles.brandingToggle} disabled={busy} onClick={() => window.confirm('Remove ' + info.domain!.hostname + ' from this website?') && call('DELETE')}>Remove domain</button></div>
      )}
      {info?.domain && !info.domain.live && (
        <div style={{ display: 'grid', gap: 12 }}>
          <p><b>Almost there.</b> Log in where you bought <b>{info.domain.hostname}</b>, open its DNS settings, and add {info.domain.records.length === 1 ? 'this record' : 'these records'}:</p>
          {info.domain.records.map((r, i) => (
            <div key={i} className={styles.enquiryCard}>
              <div><b>{r.type} record</b>{r.note && <small>{r.note}</small>}</div>
              <p>Name / Host: <b>{r.name}</b> <Copy text={r.name} /></p>
              <p style={{ overflowWrap: 'anywhere' }}>Value / Points to: <b>{r.value}</b> <Copy text={r.value} /></p>
            </div>
          ))}
          <small>Changes can take from a few minutes up to a few hours to work. If the registrar already has an “A” or “CNAME” record for this name, replace it.</small>
          <div className={styles.enquiryActions}>
            <button type="button" className={styles.brandingToggle} disabled={busy} onClick={check}>{busy ? 'Checking…' : 'Check connection'}</button>
            <button type="button" className={styles.brandingToggle} disabled={busy} onClick={() => window.confirm('Remove ' + info.domain!.hostname + '?') && call('DELETE')}>Remove</button>
          </div>
        </div>
      )}
    </section>
  );
}
