'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from '../builder.module.css';
import b from './billing.module.css';

type Period = { id: string; label: string; months: number; discount: number; price: number | null };
type Info = { state: 'free' | 'paid' | 'comped'; until: string | null; hasPrice: boolean; monthlyPrice: number | null; canPay: boolean; periods: Period[]; payments: { amount: number; currency: string; created_at: string }[] };
const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
const day = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BillingScreen() {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('annual');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch('/api/builder/billing').then(async (r) => { const d = await r.json().catch(() => ({})); if (r.status === 401) { window.location.href = '/builder/login'; return; } if (!r.ok) throw new Error(d.error || 'Could not load billing.'); setInfo(d); }).catch((e) => setError(e.message || 'Could not load billing.'));
  }, []);
  async function pay() {
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/builder/billing/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ period }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.url) throw new Error(d.error || 'Could not start the payment.');
      window.location.href = d.url;
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not start the payment.'); setBusy(false); }
  }
  const chosen = info?.periods.find((p) => p.id === period);
  return (
    <main className={styles.shell}>
      <header className={styles.top}><Link href="/builder/dashboard" className={styles.brand}>Mifi<span>Tech</span></Link><Link href="/builder/dashboard">Back to dashboard</Link></header>
      <section className={styles.panel}>
        <p className={styles.eyebrow}>YOUR PLAN</p>
        <h1>Billing</h1>
        {error && <p className={styles.message} role="alert">{error}</p>}
        {!info && !error && <p>Loading…</p>}
        {info && <>
          <div className={b.status}>
            <b>{info.state === 'comped' ? 'Paid plan (included)' : info.state === 'paid' ? 'Paid plan' : 'Free plan'}</b>
            <span>{info.state === 'paid' && info.until ? 'Active until ' + day(info.until) : info.state === 'comped' ? 'Your account has paid access.' : 'Your website is on yourname.mifitech.top and shows “Powered by MifiTech”.'}</span>
          </div>
          <p className={b.perks}>The paid plan lets you connect your own domain and removes the “Powered by MifiTech” badge.</p>
          {info.state !== 'comped' && (!info.hasPrice ? (
            <div className={b.contact}><b>Contact us to agree your price</b><p>We set a fair price for each business. Message us and we will agree it with you, then you can pay here.</p><Link className={b.pay} href="/#contact">Contact MifiTech</Link></div>
          ) : (
            <>
              <h2 className={b.h2}>{info.state === 'paid' ? 'Add more time' : 'Choose how long to pay for'}</h2>
              <div className={b.periods} role="radiogroup" aria-label="Billing period">
                {info.periods.map((p) => (
                  <button type="button" role="radio" aria-checked={period === p.id} key={p.id} className={period === p.id ? b.periodOn : b.period} onClick={() => setPeriod(p.id)}>
                    <b>{p.label}</b><span>{p.price ? naira(p.price) : ''}</span>{p.discount > 0 && <small>Save {p.discount}%</small>}
                  </button>
                ))}
              </div>
              {info.state === 'paid' && <p className={b.note}>Your new time is added after your current period ends.</p>}
              {info.canPay
                ? <button type="button" className={b.pay} onClick={pay} disabled={busy || !chosen?.price}>{busy ? 'Opening payment…' : 'Pay ' + (chosen?.price ? naira(chosen.price) : '') + ' with Paystack'}</button>
                : <p className={b.note}>Online payment is not switched on yet. Please <Link href="/#contact">contact us</Link> and we will help you pay.</p>}
            </>
          ))}
          {info.payments.length > 0 && <><h2 className={b.h2}>Payment history</h2><ul className={b.history}>{info.payments.map((p, i) => <li key={i}><span>{day(p.created_at)}</span><b>{naira(Number(p.amount))}</b></li>)}</ul></>}
        </>}
      </section>
    </main>
  );
}
