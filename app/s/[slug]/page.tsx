import { notFound } from 'next/navigation';
import styles from './published.module.css';
import { wzBody, wzRounded, wzSerif } from '@/app/builder/new/fonts';
import { getPublished, themeVars } from '@/lib/published-site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublished(slug);
  const home = data?.snapshot?.pages?.find((page: any) => page.is_homepage) || data?.snapshot?.pages?.[0];
  const title = home?.seo_json?.title || data?.site?.name || 'Website';
  const description = home?.seo_json?.description || 'Business website';
  const logo = data?.site?.settings?.siteChrome?.headerLogoUrl;
  return { title, description, openGraph: { title, description, siteName: data?.site?.name || title, type: 'website', images: logo ? [{ url: logo }] : undefined }, twitter: { card: logo ? 'summary_large_image' : 'summary', title, description, images: logo ? [logo] : undefined }, icons: logo ? { icon: logo } : undefined };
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
  const contact = data.site.settings?.contact || {};
  const whatsappNumber = String(contact.whatsapp || contact.phone || '').replace(/\D/g, '');
  const bookingHref = whatsappNumber.length >= 10 ? 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Hello, I would like to make an enquiry.') : contact.email ? 'mailto:' + contact.email : contact.phone ? 'tel:' + String(contact.phone).replace(/[^+0-9]/g, '') : '#contact';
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
        const safeColor = (value: unknown) => typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : undefined;
        const section = (
          <section className={[styles.section, styles['layout_' + layout], styles['block_' + (['hero','text','contact','services','menu','products','properties','courses','testimonials','faq','hours','booking','gallery','team','agents','projects','features'].includes(block.type) ? block.type : 'default')]].join(' ')} key={index} id={block.type === 'contact' ? 'contact' : undefined} style={{ background: safeColor(block.background), color: safeColor(block.textColor), textAlign: alignment as any }}>
            <span className={styles.kicker}>{block.type === 'hero' ? 'WELCOME' : block.type?.toUpperCase()}</span>
            {block.type === 'hero' ? <h1>{block.title}</h1> : <h2>{block.title}</h2>}
            {block.image && <img className={styles.sectionImage} src={block.image} alt={block.title || ''} loading="lazy" />}
            {block.subtitle && <p className={styles.lead}>{block.subtitle}</p>}
            {block.body && <p>{block.body}</p>}
            {Array.isArray(block.items) && block.items.length > 0 && (
              <div className={styles.itemGrid}>
                {block.items.map((item: string, i: number) => block.type === 'faq' ? (
                  <details className={styles.itemCard + ' ' + styles.faqItem} key={i}><summary>{item.split('|')[0].trim()}</summary><p>{item.split('|').slice(1).join('|').trim() || block.body || 'Contact us and our team will be happy to help.'}</p></details>
                ) : block.type === 'testimonials' ? (
                  <blockquote className={styles.itemCard + ' ' + styles.testimonialItem} key={i}><p>“{item}”</p></blockquote>
                ) : (
                  <article className={styles.itemCard} key={i}>{Array.isArray(block.images) && block.images[i] && <img className={styles.itemImage} src={block.images[i]} alt={item.split(' — ')[0]} loading="lazy" />}<span className={styles.itemName}>{item.split('|')[0].trim()}</span>{['products','menu','services','courses','properties'].includes(block.type)&&item.split('|')[1]?.trim()&&<strong className={styles.itemPrice}>{item.split('|')[1].trim()}</strong>}{item.split('|')[2]?.trim()&&<p className={styles.itemDescription}>{item.split('|').slice(2).join('|').trim()}</p>}{['menu','products','properties','courses','services'].includes(block.type) && whatsappNumber.length >= 10 && <a className={styles.itemAction} href={'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Hello, I am interested in: ' + item.split('|')[0].trim() + (item.split('|')[1]?.trim()?' ('+item.split('|')[1].trim()+')':''))} target="_blank" rel="noreferrer">{block.type === 'menu' || block.type === 'products' ? 'Order on WhatsApp' : block.type === 'properties' ? 'Enquire on WhatsApp' : 'Ask about this'}</a>}</article>
                ))}
              </div>
            )}
            {(block.button || block.type === 'booking') && (
              <a className={styles.cta} href={block.type === 'booking' && !block.buttonUrl ? bookingHref : safeHref(block.buttonUrl)}>
                {block.button || 'Request an appointment'}
              </a>
            )}
            {block.type === 'contact' && <div className={styles.contactActions}>
              {contact.phone && <a href={'tel:' + String(contact.phone).replace(/[^+0-9]/g, '')}>Call us</a>}
              {contact.whatsapp && <a href={'https://wa.me/' + whatsappNumber} target="_blank" rel="noreferrer">WhatsApp</a>}
              {contact.email && <a href={'mailto:' + contact.email}>Email us</a>}
            </div>}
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
        {typeof chrome.footerLinks === 'string' && chrome.footerLinks.trim() && <nav className={styles.footerNav}>{chrome.footerLinks.split('\n').filter(Boolean).map((line: string, index: number) => { const [label, url] = line.split('|'); return <a key={index} href={safeHref(url || '#')}>{label || url}</a>; })}</nav>}
        <div className={styles.footerPlatform}>
          <span>Powered by <a href="https://mifitech.top" target="_blank" rel="noreferrer">MifiTech</a></span>
          <span>© {new Date().getFullYear()} MifiTech. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
