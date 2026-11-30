// Path: app/admin/History.tsx
'use client';

import { useCallback, useEffect, useState } from 'react';
import { Icon } from './ui';

type Version = { id: string; savedAt: string | null; note: string };
type Props = { dirty: boolean; onRestored: (content: any) => void; notify: (msg: string, tone?: 'ok' | 'err') => void; refreshKey: number };

export default function History({ dirty, onRestored, notify, refreshKey }: Props) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/content/versions');
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not load the version history.');
      setVersions(d.versions || []);
    } catch (e) { notify(e instanceof Error ? e.message : 'Could not load the version history.', 'err'); }
    finally { setLoading(false); }
  }, [notify]);

  useEffect(() => { if (open) load(); }, [open, load, refreshKey]);

  async function restore(v: Version) {
    const when = v.savedAt ? new Date(v.savedAt).toLocaleString() : 'this version';
    const warn = dirty ? '\n\nYou also have unsaved edits, and they will be lost.' : '';
    if (!window.confirm('Restore the website content from ' + when + '? Your current live content is kept in this history, so you can switch back.' + warn)) return;
    setBusy(v.id);
    try {
      const r = await fetch('/api/admin/content/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: v.id }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not restore this version.');
      onRestored(d.content); notify('Previous version restored and live on your website.'); load();
    } catch (e) { notify(e instanceof Error ? e.message : 'Could not restore this version.', 'err'); }
    finally { setBusy(''); }
  }

  return (
    <section className="ad-card">
      <div className="ad-card-head">
        <div><h2>Version history</h2><p className="ad-sub">Every save keeps a copy of what was live before it. Restore one if a change goes wrong. The last 20 are kept.</p></div>
        <button type="button" className="ad-btn ghost" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide history' : 'Show history'}</button>
      </div>
      {open && (loading && !versions.length ? <div className="ad-skel" /> : versions.length ? <div>{versions.map((v) => (
        <article key={v.id} className="ad-item"><div className="ad-item-body" style={{ borderTop: 0, padding: '14px 18px' }}>
          <div className="ad-row ad-between">
            <div><b>{v.savedAt ? new Date(v.savedAt).toLocaleString() : v.id}</b><p className="ad-sub">{v.note || 'Saved copy'}</p></div>
            <button type="button" className="ad-btn ghost sm" disabled={!!busy} onClick={() => restore(v)}><Icon n="up" />{busy === v.id ? 'Restoring…' : 'Restore'}</button>
          </div>
        </div></article>
      ))}</div> : <p className="ad-sub">No earlier versions yet. The first one appears the next time you save a change.</p>)}
    </section>
  );
}
