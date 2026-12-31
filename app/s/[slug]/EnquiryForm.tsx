'use client';
import { useState } from 'react';
import styles from './enquiry.module.css';

/** A short, friendly enquiry form for a published website. */
export default function EnquiryForm({ siteSlug, button, placeholder }: { siteSlug: string; button?: string; placeholder?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending') return;
    const f = new FormData(e.currentTarget);
    setError(''); setState('sending');
    try {
      const r = await fetch('/api/store/enquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteSlug, name: f.get('name'), phone: f.get('phone'), email: f.get('email'), message: f.get('message'), website: f.get('website'), consent: f.get('consent') === 'on' }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'We could not send your message. Please try again.');
      setState('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not send your message. Please try again.');
      setState('idle');
    }
  }
  if (state === 'sent') return <div className={styles.done} role="status"><b>Thank you, your message is on its way.</b><p>We will get back to you soon.</p></div>;
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label>Your name<input name="name" autoComplete="name" maxLength={120} required /></label>
      <div className={styles.row}>
        <label>Phone number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={24} placeholder="0803 000 0000" /></label>
        <label>Email <small>(optional if you gave a phone)</small><input name="email" type="email" autoComplete="email" maxLength={254} /></label>
      </div>
      <label>Your message<textarea name="message" rows={4} maxLength={2000} placeholder={placeholder || 'How can we help?'} required /></label>
      <div className={styles.trap} aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={styles.consent}><input type="checkbox" name="consent" /><span>I agree to be contacted about this enquiry.</span></label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : button || 'Send enquiry'}</button>
    </form>
  );
}
