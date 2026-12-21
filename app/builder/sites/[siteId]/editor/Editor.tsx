'use client';
// Path: app/builder/sites/[siteId]/editor/Editor.tsx
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './editor.module.css';
import SiteView from '../../../SiteView';
import { display } from '../../../../fonts';
import { wzBody, wzRounded, wzSerif } from '../../../new/fonts';

type Block = { type?: string; title?: string; subtitle?: string; body?: string; button?: string; items?: string[] };
type Site = { id: string; name: string; slug: string; industry: string; status: string; settings?: any };
type Page = { id: string; title: string; content_json: Block[] };

const SECTION_INFO: Record<string, { label: string; hint: string }> = {
  hero: { label: 'Top of the page', hint: 'The first thing visitors see.' },
  text: { label: 'About', hint: 'Tell visitors who you are.' },
  services: { label: 'What you offer', hint: 'One item per line.' },
  contact: { label: 'Contact', hint: 'How customers can reach you.' },
};

export default function Editor({ siteId }: { siteId: string }) {
  const [site, setSite] = useState<Site | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [loadError, setLoadError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<'' | 'save' | 'publish'>('');
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const say = (text: string, bad = false) => {
    setToast({ text, bad });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch('/api/builder/sites/' + siteId);
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (response.status === 401) {
          window.location.href = '/builder/login';
          return;
        }
        if (!response.ok) {
          setLoadError(data.error || 'Could not load your website.');
          return;
        }
        setSite(data.site);
        setPage(data.pages?.find((p: any) => p.is_homepage) || data.pages?.[0] || null);
      } catch {
        if (!cancelled) setLoadError('We could not reach the server. Check your connection and try again.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  function updateBlock(index: number, key: keyof Block, value: string | string[]) {
    setPage((p) => {
      if (!p) return p;
      const next = [...p.content_json];
      next[index] = { ...next[index], [key]: value };
      return { ...p, content_json: next };
    });
    setDirty(true);
  }

  async function save(): Promise<boolean> {
    if (!page) return false;
    setBusy('save');
    try {
      const response = await fetch('/api/builder/sites/' + siteId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId: page.id, title: page.title, content: page.content_json }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        window.location.href = '/builder/login';
        return false;
      }
      if (!response.ok) {
        say(data.error || 'Save failed. Please try again.', true);
        return false;
      }
      setDirty(false);
      say('Changes saved.');
      return true;
    } catch {
      say('We could not reach the server. Your edits are still here, try saving again.', true);
      return false;
    } finally {
      setBusy('');
    }
  }

  async function publish() {
    if (!site) return;
    // Publishing uses what is saved, so save any edits first.
    if (dirty && !(await save())) return;
    setBusy('publish');
    try {
      const response = await fetch('/api/builder/sites/' + siteId + '/publish', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        say(data.error || 'Publish failed. Please try again.', true);
        return;
      }
      setSite((s) => (s ? { ...s, status: 'published' } : s));
      say('Your website is live.');
    } catch {
      say('We could not reach the server. Try publishing again.', true);
    } finally {
      setBusy('');
    }
  }

  const shellClass = [styles.shell, display.variable, wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ');

  if (loadError) {
    return (
      <main className={shellClass}>
        <div className={styles.centerMsg}>
          <p role="alert">{loadError}</p>
          <Link className={styles.ghost} href="/builder/dashboard">
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }
  if (!site || !page) {
    return (
      <main className={shellClass}>
        <div className={styles.centerMsg} aria-busy="true">
          <p>Loading your editor…</p>
        </div>
      </main>
    );
  }

  const published = site.status === 'published';
  const blocks = page.content_json || [];

  return (
    <main className={shellClass}>
      <header className={styles.top}>
        <Link href="/builder/dashboard" className={styles.brand}>
          Mifi<span>Tech</span> <small>BUILDER</small>
        </Link>
        <Link href="/builder/dashboard" className={styles.ghost}>
          ← Dashboard
        </Link>
      </header>

      <div className={styles.bar}>
        <div className={styles.siteInfo}>
          <h1>{site.name}</h1>
          <p>
            <span className={published ? styles.live : styles.draft}>{published ? 'Published' : 'Draft'}</span>
            <span className={styles.address}>{site.slug}.mifitech.top</span>
            {published && (
              <a href={'/s/' + site.slug} target="_blank" rel="noopener noreferrer">
                View live site
              </a>
            )}
          </p>
        </div>
        <div className={styles.actions}>
          <span className={dirty ? styles.dirty : styles.clean} aria-live="polite">
            {dirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <button type="button" className={styles.ghost} onClick={() => void save()} disabled={!dirty || !!busy}>
            {busy === 'save' ? 'Saving…' : 'Save changes'}
          </button>
          <button type="button" className={styles.publish} onClick={() => void publish()} disabled={!!busy}>
            {busy === 'publish' ? 'Publishing…' : published ? 'Publish update' : 'Publish website'}
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="group" aria-label="Editor view">
        <button type="button" aria-pressed={view === 'edit'} onClick={() => setView('edit')}>
          Edit
        </button>
        <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>
          Preview
        </button>
      </div>

      <div className={styles.work}>
        <section className={styles.editPane + (view === 'preview' ? ' ' + styles.hideOnSmall : '')} aria-label="Edit your homepage">
          <p className={styles.paneTitle}>Homepage</p>
          <p className={styles.paneHint}>Edit each section. Your changes stay as a draft until you publish.</p>
          {blocks.map((b, i) => {
            const info = SECTION_INFO[String(b.type)] || { label: String(b.type || 'Section'), hint: '' };
            return (
              <div className={styles.block} key={i}>
                <div className={styles.blockHead}>
                  <b>{info.label}</b>
                  <span>{info.hint}</span>
                </div>
                <label htmlFor={'b' + i + '-title'}>
                  Heading
                  <input id={'b' + i + '-title'} value={b.title || ''} onChange={(e) => updateBlock(i, 'title', e.target.value)} />
                </label>
                {b.subtitle !== undefined && (
                  <label htmlFor={'b' + i + '-sub'}>
                    Subheading
                    <textarea id={'b' + i + '-sub'} value={b.subtitle} onChange={(e) => updateBlock(i, 'subtitle', e.target.value)} />
                  </label>
                )}
                {b.body !== undefined && (
                  <label htmlFor={'b' + i + '-body'}>
                    Text
                    <textarea id={'b' + i + '-body'} value={b.body} onChange={(e) => updateBlock(i, 'body', e.target.value)} />
                  </label>
                )}
                {b.button !== undefined && (
                  <label htmlFor={'b' + i + '-btn'}>
                    Button text
                    <input id={'b' + i + '-btn'} value={b.button} onChange={(e) => updateBlock(i, 'button', e.target.value)} />
                  </label>
                )}
                {Array.isArray(b.items) && (
                  <label htmlFor={'b' + i + '-items'}>
                    Items (one per line)
                    <textarea id={'b' + i + '-items'} value={b.items.join('\n')} onChange={(e) => updateBlock(i, 'items', e.target.value.split('\n'))} />
                  </label>
                )}
              </div>
            );
          })}
        </section>

        <aside className={styles.previewPane + (view === 'edit' ? ' ' + styles.hideOnSmall : '')} aria-label="Live preview">
          <div className={styles.previewHead}>
            <b>Live preview</b>
            <span>Updates as you type</span>
          </div>
          <div className={styles.frame}>
            <SiteView name={site.name} blocks={blocks} settings={site.settings} embedded />
          </div>
        </aside>
      </div>

      {toast && (
        <p className={toast.bad ? styles.toastBad : styles.toast} role="status">
          {toast.text}
          {!toast.bad && published && toast.text === 'Your website is live.' && (
            <>
              {' '}
              <a href={'/s/' + site.slug} target="_blank" rel="noopener noreferrer">
                View it
              </a>
            </>
          )}
        </p>
      )}
    </main>
  );
}
