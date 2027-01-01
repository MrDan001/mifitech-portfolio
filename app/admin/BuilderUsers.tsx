// Path: app/admin/BuilderUsers.tsx
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PERIODS, periodPrice } from '@/lib/builder-billing';
import { Empty, money, timeAgo } from './ui';

type Notify = (msg: string, tone?: 'ok' | 'err') => void;
type U = {
  id: string; name: string; email: string; joined: string; lastSignIn: string | null;
  sites: { id: string; name: string; slug: string; status: string; industry: string }[];
  monthlyPrice: number | null; priceNote: string; priceUpdatedAt: string | null;
  state: 'free' | 'paid' | 'comped'; paidUntil: string | null;
  payments: { amount: number; currency: string; status: string; created_at: string }[];
};
const niceDate = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

function UserCard({ u, notify, reload }: { u: U; notify: Notify; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(u.monthlyPrice ? String(u.monthlyPrice) : '');
  const [note, setNote] = useState(u.priceNote || '');
  const [busy, setBusy] = useState(false);
  const changed = price !== (u.monthlyPrice ? String(u.monthlyPrice) : '') || note !== (u.priceNote || '');
  const typed = Number(price.replace(/,/g, ''));
  async function act(body: Record<string, unknown>, done: string) {
    setBusy(true);
    try {
      const r = await fetch('/api/admin/builder-users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: u.id, ...body }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { notify(d.error || 'Could not save.', 'err'); return; }
      notify(done); reload();
    } catch { notify('Could not reach the server.', 'err'); }
    finally { setBusy(false); }
  }
  const badge = u.state === 'comped' ? 'Paid access (given by you)' : u.state === 'paid' ? 'Paid until ' + niceDate(u.paidUntil!) : 'Free';
  return (
    <article className="ad-card" style={{ padding: 16 }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} style={{ all: 'unset', cursor: 'pointer', display: 'grid', gap: 4, width: '100%' }}>
        <b>{u.name || u.email || 'Unnamed user'}</b>
        <span className="ad-sub">{u.email} · {u.sites.length} website{u.sites.length === 1 ? '' : 's'}</span>
        <span className="ad-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <span className={'ad-badge ' + (u.state === 'free' ? '' : 'paid')}>{badge}</span>
          <span className="ad-badge">{u.monthlyPrice ? money(u.monthlyPrice) + ' / month' : 'No price set'}</span>
        </span>
        <span className="ad-sub" style={{ color: '#d9480f', fontWeight: 600 }}>{open ? 'Hide details ▴' : 'Set price and access ▾'}</span>
      </button>
      {open && (
        <div className="ad-stack" style={{ marginTop: 14 }}>
          <p className="ad-sub">Joined {niceDate(u.joined)}{u.lastSignIn ? ' · last seen ' + timeAgo(u.lastSignIn) : ''}</p>
          {u.sites.length > 0 && <p className="ad-sub">{u.sites.map((s) => s.name + ' (' + s.slug + '.mifitech.top, ' + s.status + ')').join(' · ')}</p>}
          <label className="ad-field"><span>Monthly price (₦)</span>
            <input className="ad-in" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9,]/g, ''))} placeholder="e.g. 15000" /></label>
          {typed > 0 && (
            <p className="ad-sub">They will see: {(Object.keys(PERIODS) as (keyof typeof PERIODS)[]).map((k) => PERIODS[k].label + ' ' + money(periodPrice(typed, k) || 0) + (PERIODS[k].discount ? ' (' + PERIODS[k].discount + '% off)' : '')).join(' · ')}</p>
          )}
          <label className="ad-field"><span>Note (only you see this)</span>
            <textarea className="ad-in" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you agreed with this user" /></label>
          <div className="ad-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="ad-btn lime" disabled={busy || !changed} onClick={() => act({ action: 'price', monthlyPrice: price ? typed : null, note }, price ? 'Price saved.' : 'Price removed.')}>{busy ? 'Saving…' : 'Save price'}</button>
            {u.state === 'comped'
              ? <button type="button" className="ad-btn ghost" disabled={busy} onClick={() => window.confirm('Take away paid access from this user?') && act({ action: 'revoke' }, 'Paid access removed.')}>Remove paid access</button>
              : <button type="button" className="ad-btn ghost" disabled={busy} onClick={() => window.confirm('Give this user paid access without payment?') && act({ action: 'grant' }, 'Paid access given.')}>Give paid access</button>}
          </div>
          {u.state !== 'comped' && (
            <div className="ad-row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <span className="ad-sub">Add paid time:</span>
              {[1, 3, 6, 12].map((m) => <button key={m} type="button" className="ad-btn ghost sm" disabled={busy} onClick={() => window.confirm('Add ' + m + ' month(s) of paid access?') && act({ action: 'extend', months: m }, m + ' month(s) added.')}>{m} mo</button>)}
              {u.paidUntil && u.state === 'paid' && <button type="button" className="ad-btn ghost sm" disabled={busy} onClick={() => window.confirm('End their paid time now?') && act({ action: 'revoke' }, 'Paid time ended.')}>End now</button>}
            </div>
          )}
          <div>
            <b>Payments</b>
            {u.payments.length === 0 ? <p className="ad-sub">No payments yet.</p> : u.payments.map((p, i) => <p className="ad-sub" key={i}>{niceDate(p.created_at)} · {money(p.amount, p.currency)} · {p.status}</p>)}
          </div>
        </div>
      )}
    </article>
  );
}

export default function BuilderUsers({ notify }: { notify: Notify }) {
  const [items, setItems] = useState<U[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'free' | 'paid' | 'noprice'>('all');
  const load = useCallback(async () => {
    const r = await fetch('/api/admin/builder-users').catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) { const m = d.error || 'Could not load builder users.'; notify(m, 'err'); setLoadError(m); setItems([]); return; }
    setLoadError(''); setItems(d.items || []);
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => (items || []).filter((u) => {
    const hit = !q.trim() || (u.name + ' ' + u.email + ' ' + u.sites.map((s) => s.slug).join(' ')).toLowerCase().includes(q.trim().toLowerCase());
    const f = filter === 'all' || (filter === 'free' && u.state === 'free') || (filter === 'paid' && u.state !== 'free') || (filter === 'noprice' && !u.monthlyPrice);
    return hit && f;
  }), [items, q, filter]);
  const paid = (items || []).filter((u) => u.state !== 'free').length;
  return (
    <div className="ad-stack">
      <section className="ad-card">
        <div className="ad-card-head"><div><h2>Website builder users</h2><p className="ad-sub">{items ? items.length + (items.length === 1 ? ' user · ' : ' users · ') + paid + ' on paid access' : 'Loading…'}</p></div></div>
        <div className="ad-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <input className="ad-in" style={{ flex: '1 1 200px' }} placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="ad-in" style={{ width: 'auto' }} value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">Everyone</option><option value="free">Free</option><option value="paid">Paid</option><option value="noprice">No price set</option>
          </select>
        </div>
      </section>
      {loadError && (
        <section className="ad-card" role="alert"><b>We could not load your users.</b><p className="ad-sub">{loadError}</p><button type="button" className="ad-btn ghost" onClick={() => { setLoadError(''); setItems(null); load(); }}>Try again</button></section>
      )}
      {items && !loadError && shown.length === 0 && <Empty title="No users found" text="Builder accounts will appear here as people sign up." />}
      {shown.map((u) => <UserCard key={u.id} u={u} notify={notify} reload={load} />)}
    </div>
  );
}
