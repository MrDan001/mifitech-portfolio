'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from '../../builder.module.css';
import b from '../billing.module.css';

export default function SuccessScreen() {
  const [state, setState] = useState<'checking' | 'success' | 'pending' | 'failed'>('checking');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const reference = q.get('reference') || q.get('trxref') || '';
    if (!reference) { setState('failed'); return; }
    let tries = 0, stop = false;
    const check = async () => {
      try {
        const r = await fetch('/api/builder/billing/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reference }) });
        const d = await r.json().catch(() => ({}));
        if (stop) return;
        if (r.ok && d.status === 'success') { setState('success'); return; }
        if (r.ok && d.status === 'failed') { setState('failed'); return; }
      } catch { /* try again */ }
      if (++tries >= 6) { if (!stop) setState('pending'); return; }
      setTimeout(check, 3000);
    };
    check();
    return () => { stop = true; };
  }, []);
  return (
    <main className={styles.shell}>
      <header className={styles.top}><Link href="/builder/dashboard" className={styles.brand}>Mifi<span>Tech</span></Link></header>
      <section className={styles.panel} role="status" aria-live="polite">
        {state === 'checking' && <><h1>Confirming your payment…</h1><p>This takes a few seconds. Please do not close this page.</p></>}
        {state === 'success' && <><h1>Payment received. Thank you!</h1><p>Your paid plan is now active.</p><Link className={b.pay} href="/builder/billing">See my plan</Link></>}
        {state === 'pending' && <><h1>We are still confirming your payment</h1><p>If money left your account it will show on your Billing page within a few minutes. If it does not, please contact us and we will sort it out.</p><Link className={b.pay} href="/builder/billing">Check my plan</Link></>}
        {state === 'failed' && <><h1>The payment did not go through</h1><p>You have not been charged for this attempt. You can try again from your Billing page.</p><Link className={b.pay} href="/builder/billing">Back to billing</Link></>}
      </section>
    </main>
  );
}
