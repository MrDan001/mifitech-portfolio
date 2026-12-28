import type { CSSProperties } from 'react';
import styles from './published.module.css';
import { wzBody, wzRounded, wzSerif } from '@/app/builder/new/fonts';
import { themeVars } from '@/lib/published-site';
import ProductStore from './ProductStore';
import { SiteFooter, SiteHeader } from './SiteChrome';
import Carousel from './Carousel';
import { displayPrice, parseListing, stockOf } from '@/lib/published-format';

/** One renderer for every published page, so the home page and inner pages always look the same. */
/** Section labels shown above headings. Plain content sections get none, so visitors never see internal names like "TEXT". */
const KICKERS: Record<string, string> = { features: 'OUR PROMISE', services: 'SERVICES', menu: 'MENU', products: 'SHOP', properties: 'PROPERTIES', courses: 'COURSES', testimonials: 'TESTIMONIALS', faq: 'QUESTIONS', hours: 'OPENING HOURS', booking: 'BOOKING', gallery: 'GALLERY', team: 'OUR TEAM', agents: 'OUR AGENTS', projects: 'OUR WORK', contact: 'CONTACT' };

export default function PublishedView({ data, blocks, isHome }: { data: any; blocks: any[]; isHome: boolean }) {
  const vars = themeVars(data.site.settings);
  const themed = !!vars;
  const chrome = data.site.settings?.siteChrome || {};
  const fontClasses = themed ? [wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ') : '';
  const contact = data.site.settings?.contact || {};
  const whatsappNumber = String(contact.whatsapp || contact.phone || '').replace(/\D/g, '');
  const bookingHref = whatsappNumber.length >= 10 ? 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Hello, I would like to make an enquiry.') : contact.email ? 'mailto:' + contact.email : contact.phone ? 'tel:' + String(contact.phone).replace(/[^+0-9]/g, '') : '#contact';
  const platformFallback = data.site.slug ? '/s/' + encodeURIComponent(data.site.slug) : '/';
  const safeHref = (value: unknown) => { if (typeof value !== 'string' || !/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(value)) return '#contact'; if (value === '/') return platformFallback; if (value.startsWith('/') && !value.startsWith('/s/')) return platformFallback + value; return value; };

  const renderListing = (item: string, i: number, block: any) => {
    const l = parseListing(item);
    const priced = ['menu', 'services', 'courses', 'properties'].includes(block.type);
    const price = priced ? displayPrice(l.price) : '';
    const askable = ['menu', 'properties', 'courses', 'services'].includes(block.type) && whatsappNumber.length >= 10;
    return (
      <article className={styles.itemCard} key={i}>
        {Array.isArray(block.images) && block.images[i] && <img className={styles.itemImage} src={block.images[i]} alt={l.name} loading="lazy" />}
        <span className={styles.itemName}>{l.name}</span>
        {price && <strong className={styles.itemPrice}>{price}</strong>}
        {l.details && <p className={styles.itemDescription}>{l.details}</p>}
        {askable && <a className={styles.itemAction} href={'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Hello, I am interested in: ' + l.name + (price ? ' (' + price + ')' : ''))} target="_blank" rel="noreferrer">{block.type === 'menu' ? 'Order on WhatsApp' : block.type === 'properties' ? 'Enquire on WhatsApp' : 'Ask about this'}</a>}
      </article>
    );
  };

  return (
    <main className={[styles.site, themed ? styles.themed : '', fontClasses].join(' ').trim()} style={vars as CSSProperties}>
      <SiteHeader siteName={data.site.name} pages={data.snapshot.pages || []} sections={isHome ? blocks : undefined} chrome={chrome} safeHref={safeHref} />
      {blocks.filter((block: any) => block.type === 'carousel').slice(0, 1).map((block: any) => <Carousel key="site-carousel" slides={Array.isArray(block.slides) ? block.slides : []} safeHref={safeHref} />)}
      {blocks.filter((block: any) => block.type !== 'carousel').map((block: any, index: number) => {
        const isHero = themed && block.type === 'hero';
        const layout = ['standard','cards','split','banner'].includes(block.layout) ? block.layout : 'standard';
        const alignment = ['left','center','right'].includes(block.alignment) ? block.alignment : 'center';
        const safeColor = (value: unknown) => typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : undefined;
        const section = (
          <section className={[styles.section, styles['layout_' + layout], styles['block_' + (['hero','text','contact','services','menu','products','properties','courses','testimonials','faq','hours','booking','gallery','team','agents','projects','features'].includes(block.type) ? block.type : 'default')]].join(' ')} key={index} id={block.type === 'contact' ? 'contact' : ['services','menu','products','properties','courses'].includes(block.type) ? 'services' : block.type === 'text' ? 'about' : block.type === 'hero' ? 'home' : undefined} style={{ background: safeColor(block.background), color: safeColor(block.textColor), textAlign: alignment as any }}>
            {KICKERS[block.type] && <span className={styles.kicker}>{KICKERS[block.type]}</span>}
            {block.type === 'hero' ? <h1>{block.title}</h1> : <h2>{block.title}</h2>}
            {block.image && <img className={styles.sectionImage} src={block.image} alt={block.title || ''} loading="lazy" />}
            {block.subtitle && <p className={styles.lead}>{block.subtitle}</p>}
            {block.body && <p>{block.body}</p>}
            {block.type === 'products' && Array.isArray(block.items) && <ProductStore siteSlug={data.site.slug} siteName={data.site.name} products={block.items.map((item: string, i: number) => { const l = parseListing(item); return { name: l.name, price: l.price, details: l.details, image: block.images?.[i] || '', stock: stockOf(block.stockCounts?.[i]) }; })} bankName={chrome.paymentBankName || ''} accountName={chrome.paymentAccountName || ''} accountNumber={chrome.paymentAccountNumber || ''} instructions={chrome.paymentInstructions || ''} />}
            {block.type === 'features' && Array.isArray(block.items) && block.items.length > 0 && <div className={styles.featureGrid}>{block.items.map((item: string, i: number) => { const [title, ...copy] = item.split('|'); return <article className={styles.featureItem} key={i}><span className={styles.featureNumber}>0{i + 1}</span><div><h3>{title.trim()}</h3>{copy.join('|').trim() && <p>{copy.join('|').trim()}</p>}</div><span className={styles.featureMark} aria-hidden="true">↗</span></article>; })}</div>}
            {block.type !== 'products' && block.type !== 'features' && Array.isArray(block.items) && block.items.length > 0 && (
              <div className={styles.itemGrid}>
                {block.items.map((item: string, i: number) => block.type === 'faq' ? (
                  <details className={styles.itemCard + ' ' + styles.faqItem} key={i}><summary>{item.split('|')[0].trim()}</summary><p>{item.split('|').slice(1).join('|').trim() || block.body || 'Contact us and our team will be happy to help.'}</p></details>
                ) : block.type === 'testimonials' ? (
                  <blockquote className={styles.itemCard + ' ' + styles.testimonialItem} key={i}><p>“{item}”</p></blockquote>
                ) : (
                  renderListing(item, i, block)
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
      <SiteFooter siteName={data.site.name} pages={data.snapshot.pages || []} sections={blocks} contact={contact} chrome={chrome} safeHref={safeHref} />
    </main>
  );
}
