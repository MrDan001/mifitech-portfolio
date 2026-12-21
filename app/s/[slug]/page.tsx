// Path: app/s/[slug]/page.tsx
import type { CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import styles from './published.module.css';
import { FONTS } from '@/app/builder/new/wizard-config';
import { wzBody, wzRounded, wzSerif } from '@/app/builder/new/fonts';

export const dynamic = 'force-dynamic';

export async function getPublished(slug: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return null;
  const response = await fetch(base + '/rest/v1/builder_sites?select=id,name,slug,industry,theme,settings,published_version_id,status&slug=eq.' + encodeURIComponent(slug) + '&status=eq.published', { headers: { apikey: key }, cache: 'no-store' });
  if (!response.ok) return null;
  const sites = await response.json();
  if (!sites?.length) return null;
  const site = sites[0];
  const versionResponse = await fetch(base + '/rest/v1/builder_site_versions?select=snapshot&id=eq.' + encodeURIComponent(site.published_version_id), { headers: { apikey: key }, cache: 'no-store' });
  if (!versionResponse.ok) return null;
  const versions = await versionResponse.json();
  if (!versions?.length) return null;
  return { site, snapshot: versions[0].snapshot };
}

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Colours and font chosen in the website wizard. Sites made before the wizard have none and keep the original look. */
export function themeVars(settings: any): CSSProperties | undefined {
  const t = { ...(settings?.theme || {}), ...(settings?.design || {}) };
  if (!Object.keys(t).length) return undefined;
  const hex = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback);
  const font = FONTS.find((f) => f.id === t.fontId) || FONTS[0];
  const width = ['960px','1120px','1320px'].includes(t.width) ? t.width : '1120px';
  const radius = ['0px','8px','14px','24px'].includes(t.radius) ? t.radius : '14px';
  return {
    '--bg': hex(t.background, '#faf9f4'),
    '--ink': hex(t.ink, '#20251e'),
    '--pr': hex(t.primary, '#20251e'),
    '--ac': hex(t.accent, '#819568'),
    '--hf': font.stack,
    '--site-width': width,
    '--card-radius': radius,
  } as CSSProperties;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  return { title: data?.snapshot?.pages?.[0]?.seo_json?.title || data?.site?.name || 'Website', description: data?.snapshot?.pages?.[0]?.seo_json?.description || 'Business website' };
}

export default async function PublishedSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  if (!data) notFound();
  const page = data.snapshot.pages?.find((p: any) => p.is_homepage) || data.snapshot.pages?.[0];
  const blocks = page?.content_json || [];
  const vars = themeVars(data.site.settings);
  const themed = !!vars;
  const chrome = data.site.settings?.siteChrome || {};
  const headerBrand = typeof chrome.headerBrand === 'string' && chrome.headerBrand.trim() ? chrome.headerBrand : data.site.name;
  const headerLinks = typeof chrome.headerLinks === 'string' ? chrome.headerLinks.split('\n').filter(Boolean).map((line: string) => { const [label, url] = line.split('|'); return { label: label || url || '', url: url || '#' }; }) : [{ label: 'Contact', url: '#contact' }];
  const fontClasses = themed ? [wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ') : '';

  return (
    <main className={[styles.site, themed ? styles.themed : '', fontClasses].join(' ').trim()} style={vars}>
      <header className={styles.header} style={{ background: typeof chrome.headerBackground === 'string' ? chrome.headerBackground : undefined }}>
        {typeof chrome.headerLogoUrl === 'string' && chrome.headerLogoUrl ? <img className={styles.headerLogo} src={chrome.headerLogoUrl} alt={headerBrand} /> : <strong>{headerBrand}</strong>}
        <nav className={styles.headerNav}>{headerLinks.map((link: {label:string;url:string}, index: number) => <a key={index} href={link.url}>{link.label}</a>)}</nav>
      </header>
      {blocks.map((block: any, index: number) => {
        const isHero = themed && block.type === 'hero';
        const layout = ['standard','cards','split','banner'].includes(block.layout) ? block.layout : 'standard';
        const alignment = ['left','center','right'].includes(block.alignment) ? block.alignment : 'center';
        const safeColor = (value: unknown) => typeof value === 'string' && HEX.test(value) ? value : undefined;
        const section = (
          <section className={[styles.section, styles['layout_' + layout]].join(' ')} key={index} id={block.type === 'contact' ? 'contact' : undefined} style={{ background: safeColor(block.background), color: safeColor(block.textColor), textAlign: alignment as any }}>
            <span className={styles.kicker}>{block.type === 'hero' ? 'WELCOME' : block.type?.toUpperCase()}</span>
            {block.type === 'hero' ? <h1>{block.title}</h1> : <h2>{block.title}</h2>}
            {block.image && <img className={styles.sectionImage} src={block.image} alt={block.title || ''} loading="lazy" />}
            {block.subtitle && <p className={styles.lead}>{block.subtitle}</p>}
            {block.body && <p>{block.body}</p>}
            {block.items && (
              <div className={styles.itemGrid}>
                {block.items.map((item: string, i: number) => (
                  <article className={styles.itemCard} key={i}>{Array.isArray(block.images) && block.images[i] && <img className={styles.itemImage} src={block.images[i]} alt={item.split(" — ")[0]} loading="lazy" />}<span>{item}</span></article>
                ))}
              </div>
            )}
            {block.button && (
              <a className={styles.cta} href="#contact">
                {block.button}
              </a>
            )}
          </section>
        );
        return isHero ? (
          <div className={styles.heroBand} key={index}>
            {section}
          </div>
        ) : (
          section
        );
      })}
      <footer className={styles.footer} style={{ background: typeof chrome.footerBackground === 'string' ? chrome.footerBackground : undefined }}>
        {typeof chrome.footerText === 'string' && chrome.footerText.trim() && <div className={styles.footerBusiness}>{chrome.footerText}</div>}
        <div className={styles.footerPlatform}>
          <span>Powered by <a href="https://mifitech.top" target="_blank" rel="noreferrer">MifiTech</a></span>
          <span>© {new Date().getFullYear()} MifiTech. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
