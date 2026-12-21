import { notFound } from 'next/navigation';
import styles from './published.module.css';
import { wzBody, wzRounded, wzSerif } from '@/app/builder/new/fonts';
import { getPublished, themeVars } from '@/lib/published-site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  const home = data?.snapshot?.pages?.find((page: any) => page.is_homepage) || data?.snapshot?.pages?.[0];
  return { title: home?.seo_json?.title || data?.site?.name || 'Website', description: home?.seo_json?.description || 'Business website' };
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
  const safeHref = (value: unknown) => typeof value === 'string' && /^(https?:\/\/|mailto:|tel:|#|\/)/i.test(value) ? value : '#contact';

  return (
    <main className={[styles.site, themed ? styles.themed : '', fontClasses].join(' ').trim()} style={vars}>
      <header className={styles.header} style={{ background: typeof chrome.headerBackground === 'string' ? chrome.headerBackground : undefined }}>
        {typeof chrome.headerLogoUrl === 'string' && chrome.headerLogoUrl ? <img className={styles.headerLogo} src={chrome.headerLogoUrl} alt={headerBrand} /> : <strong>{headerBrand}</strong>}
        <nav className={styles.headerNav}>{headerLinks.map((link: {label:string;url:string}, index: number) => <a key={index} href={safeHref(link.url)}>{link.label}</a>)}</nav>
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
              <a className={styles.cta} href={safeHref(block.buttonUrl)}>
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
        {typeof chrome.footerLinks === 'string' && chrome.footerLinks.trim() && <nav className={styles.footerNav}>{chrome.footerLinks.split('\\n').filter(Boolean).map((line: string, index: number) => { const [label, url] = line.split('|'); return <a key={index} href={safeHref(url || '#')}>{label || url}</a>; })}</nav>}
        <div className={styles.footerPlatform}>
          <span>Powered by <a href="https://mifitech.top" target="_blank" rel="noreferrer">MifiTech</a></span>
          <span>© {new Date().getFullYear()} MifiTech. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
