'use client';
// Path: app/builder/dashboard/Dashboard.tsx
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './dashboard.module.css';
import { display } from '../../fonts';
import { wzBody, wzRounded, wzSerif } from '../new/fonts';

type Site = { id: string; name: string; slug: string; industry: string; status: string; settings?: any };

const HEX = /^#[0-9a-fA-F]{6}$/;
const color = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback);

export default function Dashboard() {
  const [sites, setSites] = useState<Site[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch('/api/builder/sites');
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (response.status === 401) {
          window.location.href = '/builder/login';
          return;
        }
        if (!response.ok) setError(data.error || 'We could not load your websites.');
        else setSites(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setError('We could not reach the server. Check your connection and try again.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch('/api/builder/auth/logout', { method: 'POST' }).catch(() => null);
    window.location.href = '/builder/login';
  }

  return (
    <main className={[styles.shell, display.variable, wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ')}>
      <header className={styles.top}>
        <Link href="/website-builder" className={styles.brand}>
          Mifi<span>Tech</span> <small>BUILDER</small>
        </Link>
        <button type="button" className={styles.ghost} onClick={logout}>
          Sign out
        </button>
      </header>

      <div className={styles.wrap}>
        <section className={styles.welcome}>
          <div>
            <p className={styles.eyebrow}>YOUR WORKSPACE</p>
            <h1>Your websites</h1>
            <p className={styles.sub}>Create, edit and publish your business website from one place.</p>
          </div>
          <Link className={styles.primary} href="/builder/new">
            + Create a website
          </Link>
        </section>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {sites === null && !error && (
          <div className={styles.grid} aria-busy="true" aria-label="Loading your websites">
            {[0, 1].map((i) => (
              <div className={styles.card + ' ' + styles.skeleton} key={i} />
            ))}
          </div>
        )}

        {sites && sites.length === 0 && (
          <section className={styles.empty}>
            <h2>Your first website starts here.</h2>
            <p>Answer a few quick questions and we’ll build a first draft in your own colours.</p>
            <Link className={styles.primary} href="/builder/new">
              Create your first website
            </Link>
          </section>
        )}

        {sites && sites.length > 0 && (
          <div className={styles.grid}>
            {sites.map((s) => {
              const theme = s.settings?.theme;
              const pr = color(theme?.primary, '#20251e');
              const ac = color(theme?.accent, '#e75b35');
              const published = s.status === 'published';
              const city = typeof s.settings?.city === 'string' ? s.settings.city : '';
              return (
                <article className={styles.card} key={s.id}>
                  <div className={styles.thumb} style={{ background: pr }} aria-hidden="true">
                    <span style={{ color: ac }}>{(s.name.trim()[0] || 'W').toUpperCase()}</span>
                    <i style={{ background: ac }} />
                  </div>
                  <div className={styles.cardBody}>
                    <span className={published ? styles.live : styles.draft}>{published ? 'Published' : 'Draft'}</span>
                    <h2>{s.name}</h2>
                    <p className={styles.address}>{s.slug}.mifitech.top</p>
                    <small>{[s.industry, city].filter(Boolean).join(' · ')}</small>
                  </div>
                  <div className={styles.actions}>
                    <Link className={styles.primarySmall} href={'/builder/sites/' + s.id + '/editor'}>
                      Edit website
                    </Link>
                    {published && (
                      <a className={styles.ghostSmall} href={'/s/' + s.slug} target="_blank" rel="noopener noreferrer">
                        View site
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
