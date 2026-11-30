// Path: app/admin/Proposals.tsx
'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Badge, Empty, Icon, SelectField, TextField, money, pretty, proposalStatuses, timeAgo } from './ui';

type Row = Record<string, any>;
const blank = { client_name: '', client_email: '', business_name: '', scope: '', timeline: '', amount: '', currency: 'NGN', payment_terms: '60% commencement; 40% before launch.', payment_instructions: '' };
const TERMS: Array<[string, string]> = [['60% commencement; 40% before launch.', '60% to start, 40% before launch'], ['50% commencement; 50% on completion.', '50% to start, 50% on completion'], ['100% upfront before work begins.', '100% upfront'], ['', 'Custom (type below)']];

type FieldProps = { f: Record<string, string>; set: (k: string) => (v: string) => void };
function Fields({ f, set }: FieldProps) {
  return (
    <>
          <div className="ad-grid2"><TextField label="Client name" value={f.client_name} onChange={set('client_name')} /><TextField label="Client email" type="email" value={f.client_email} onChange={set('client_email')} /></div>
          <TextField label="Business name" value={f.business_name} onChange={set('business_name')} />
          <TextField label="Scope of work" area rows={6} value={f.scope} onChange={set('scope')} hint="List what you will deliver, page by page or feature by feature." />
          <div className="ad-grid2"><TextField label="Timeline" value={f.timeline} onChange={set('timeline')} placeholder="For example: 3 weeks" /><div className="ad-grid2"><TextField label="Amount" type="number" value={f.amount} onChange={set('amount')} hint={Number(f.amount) > 0 ? money(f.amount, f.currency) : ''} /><SelectField label="Currency" value={f.currency} onChange={set('currency')} options={[['NGN', 'NGN'], ['USD', 'USD'], ['GBP', 'GBP'], ['EUR', 'EUR']]} /></div></div>
          <div className="ad-grid2">
            <SelectField label="Payment terms preset" value={TERMS.some(([v]) => v === f.payment_terms) ? f.payment_terms : ''} onChange={(v) => v && set('payment_terms')(v)} options={TERMS} />
            <TextField label="Payment terms" value={f.payment_terms} onChange={set('payment_terms')} />
          </div>
          <TextField label="Payment instructions" area value={f.payment_instructions} onChange={set('payment_instructions')} hint="Bank name, account name and number, or a payment link." />
    </>
  );
}

// Accepted or paid proposals are the client's agreed terms, so they cannot be edited or deleted.
const EDIT_LOCKED = ['accepted', 'awaiting_payment', 'paid', 'in_progress', 'completed'];
const DELETABLE = ['draft', 'sent', 'declined'];
const LOCK_HINT = 'This proposal has been accepted or paid. Use Duplicate to make a changed version.';
const pick = (p: Row) => ({ client_name: p.client_name || '', client_email: p.client_email || '', business_name: p.business_name || '', scope: p.scope || '', timeline: p.timeline || '', amount: String(p.amount ?? ''), currency: p.currency || 'NGN', payment_terms: p.payment_terms || '', payment_instructions: p.payment_instructions || '' });

type Props = { proposals: Row[]; loading: boolean; draft: Row | null; onCreate: (data: Record<string, string>) => Promise<string | null>; onStatus: (id: string, status: string) => void; onUpdate: (id: string, fields: Record<string, string>) => Promise<boolean>; onDelete: (id: string) => void; onSend: (id: string) => Promise<void>; notify: (msg: string, tone?: 'ok' | 'err') => void };

export default function Proposals({ proposals, loading, draft, onCreate, onStatus, onUpdate, onDelete, onSend, notify }: Props) {
  const [form, setForm] = useState<Record<string, string>>(blank);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>(blank);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState('');
  const setEdit = (k: string) => (v: string) => setEditForm((f) => ({ ...f, [k]: v }));
  const [filter, setFilter] = useState('all');
  const set = (k: string) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!draft) return;
    setForm({ ...blank, client_name: draft.name || '', client_email: draft.email || '', business_name: draft.business || '', scope: draft.details ? 'Project brief from the enquiry:\n' + draft.details : '' });
    setShowForm(true); setMade('');
  }, [draft]);

  const shown = useMemo(() => proposals.filter((p) => filter === 'all' || p.status === filter), [proposals, filter]);
  const link = (token: string) => location.origin + '/proposal/' + token;
  const copy = (text: string) => navigator.clipboard.writeText(text).then(() => notify('Link copied.')).catch(() => notify('Could not copy. Select the link and copy it manually.', 'err'));

  function startEdit(p: Row) { setEditId(p.id); setEditForm(pick(p)); }
  async function saveEdit(e: FormEvent) {
    e.preventDefault(); if (!editId) return;
    setSaving(true);
    const ok = await onUpdate(editId, editForm);
    setSaving(false);
    if (ok) setEditId(null);
  }
  function duplicate(p: Row) {
    setForm({ ...pick(p) }); setShowForm(true); setMade(''); setEditId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Copied into the new proposal form. Change what you need, then create the link.');
  }
  async function send(p: Row) {
    if (!window.confirm('Email the proposal link to ' + p.client_email + ' now?')) return;
    setSending(p.id); await onSend(p.id); setSending('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    const token = await onCreate(form);
    setBusy(false);
    if (token) { setMade(link(token)); setForm(blank); }
  }

  return (
    <div className="ad-stack">
      <section className="ad-card">
        <div className="ad-card-head"><div><h2>New proposal</h2><p className="ad-sub">Create a private link your client can open to review the scope and pay.</p></div><button className="ad-btn" onClick={() => setShowForm(!showForm)} aria-expanded={showForm}><Icon n={showForm ? 'x' : 'plus'} />{showForm ? 'Close' : 'Create proposal'}</button></div>
        {made && <div className="ad-callout"><Icon n="check" /><div><b>Proposal created.</b> Share this private link with your client:<br /><a href={made} target="_blank" rel="noreferrer">{made}</a><div className="ad-row" style={{ marginTop: 8 }}><button className="ad-btn ghost sm" onClick={() => copy(made)}><Icon n="copy" />Copy link</button></div></div></div>}
        {showForm && <form className="ad-stack" onSubmit={submit}>
          <Fields f={form} set={set} />
          <div className="ad-row"><button className="ad-btn lime" disabled={busy}>{busy ? 'Creating…' : 'Create proposal link'}</button><button type="button" className="ad-btn ghost" onClick={() => setForm(blank)}>Clear form</button></div>
        </form>}
      </section>
      <div className="ad-chips" role="group" aria-label="Filter proposals">
        {[['all', 'All'], ...proposalStatuses.map((s) => [s, pretty(s)])].map(([s, label]) => <button key={s} className="ad-chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>{label}<b>{s === 'all' ? proposals.length : proposals.filter((p) => p.status === s).length}</b></button>)}
      </div>
      {loading ? <div className="ad-skel" /> : shown.length ? <div>{shown.map((p) => (
        <article key={p.id} className="ad-item"><div className="ad-item-body" style={{ borderTop: 0, paddingTop: 18 }}>
          <div className="ad-row ad-between"><div><h3 style={{ fontSize: 19 }}>{p.business_name}</h3><p className="ad-sub">{p.client_name} · {p.client_email}{p.created_at ? ' · ' + timeAgo(p.created_at) : ''}</p></div><div style={{ textAlign: 'right' }}><b style={{ fontSize: 20 }}>{money(p.amount, p.currency)}</b><div><Badge s={p.status} /></div></div></div>
          {editId === p.id && <form className="ad-stack" onSubmit={saveEdit} style={{ margin: '14px 0' }}>
            <Fields f={editForm} set={setEdit} />
            <div className="ad-row"><button className="ad-btn lime" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button><button type="button" className="ad-btn ghost" onClick={() => setEditId(null)}>Cancel</button></div>
          </form>}
          <div className="ad-row">
            <select className="ad-in" style={{ width: 'auto' }} aria-label={'Status for ' + p.business_name} value={p.status} onChange={(e) => onStatus(p.id, e.target.value)}>{proposalStatuses.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}</select>
            <a className="ad-btn ghost sm" href={'/proposal/' + p.token} target="_blank" rel="noreferrer"><Icon n="ext" />Open</a>
            <button className="ad-btn ghost sm" onClick={() => copy(link(p.token))}><Icon n="copy" />Copy link</button>
            <a className="ad-btn ghost sm" href={'mailto:' + p.client_email + '?subject=' + encodeURIComponent('Your MifiTech proposal') + '&body=' + encodeURIComponent('Hello ' + String(p.client_name).split(' ')[0] + ',\n\nHere is your proposal:\n' + link(p.token) + '\n')}><Icon n="mail" />Open in my email</a>
          </div>
          <div className="ad-row">
            <button className="ad-btn lime sm" onClick={() => send(p)} disabled={sending === p.id}><Icon n="mail" />{sending === p.id ? 'Sending…' : 'Send to client'}</button>
            <button className="ad-btn ghost sm" onClick={() => startEdit(p)} disabled={EDIT_LOCKED.includes(p.status) || editId === p.id} title={EDIT_LOCKED.includes(p.status) ? LOCK_HINT : undefined}><Icon n="edit" />Edit</button>
            <button className="ad-btn ghost sm" onClick={() => duplicate(p)}><Icon n="copy" />Duplicate</button>
            <button className="ad-btn danger sm" onClick={() => onDelete(p.id)} disabled={!DELETABLE.includes(p.status)} title={DELETABLE.includes(p.status) ? undefined : 'Accepted or paid proposals are kept as a record. Change the status instead.'}><Icon n="trash" />Delete</button>
          </div>
        </div></article>
      ))}</div> : <Empty title={proposals.length ? 'No proposals with this status' : 'No proposals yet'} text={proposals.length ? 'Pick another status above.' : 'Create your first proposal to start tracking payments.'} />}
    </div>
  );
}