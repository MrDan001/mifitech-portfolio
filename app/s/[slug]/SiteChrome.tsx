import styles from './published.module.css';
import { emailBreak } from '@/lib/published-format';

type SitePage = { title?: string; slug?: string; is_homepage?: boolean };
type SiteSection = { type?: string };
type ContactInfo = { phone?: string; email?: string; whatsapp?: string; address?: string };
type ChromeSettings = {
  headerBrand?: string;
  headerLogoUrl?: string;
  headerBackground?: string;
  headerTextColor?: string;
  headerLinks?: string;
  headerStyle?: string;
  headerCta?: string;
  headerCtaUrl?: string;
  footerText?: string;
  footerLinks?: string;
  footerBackground?: string;
  footerTextColor?: string;
  footerStyle?: string;
};

function listingLabel(types: Set<string>, industry?: string) {
  return types.has('products') ? 'Shop' : types.has('menu') ? 'Menu' : types.has('properties') ? 'Properties' : types.has('courses') ? 'Courses' : industry === 'Beauty & Wellness' ? 'Treatments' : industry === 'Technology' ? 'Solutions' : 'Services';
}
function footerPrompt(types: Set<string>) {
  return types.has('products') ? 'Ready to order?' : types.has('menu') ? 'Hungry? Ask us' : types.has('properties') ? 'Looking for a place?' : types.has('courses') ? 'Ready to learn?' : types.has('booking') ? 'Ready to book?' : 'Have a question?';
}
function headerPrompt(types: Set<string>) {
  return types.has('products') ? 'Shop now' : types.has('menu') ? 'Order now' : types.has('properties') ? 'View properties' : types.has('courses') ? 'See courses' : types.has('booking') ? 'Book now' : 'Contact us';
}
function parseLinks(value: unknown) {
  if (typeof value !== 'string') return [];
  return value.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const divider = line.indexOf('|');
    return divider < 0 ? { label: line, url: '#' } : { label: line.slice(0, divider).trim(), url: line.slice(divider + 1).trim() || '#' };
  }).filter((item) => item.label);
}

export function SiteHeader({
  siteName,
  industry,
  pages,
  sections,
  chrome,
  safeHref,
}: {
  siteName: string;
  industry?: string;
  pages: SitePage[];
  sections?: SiteSection[];
  chrome: ChromeSettings;
  safeHref: (value: unknown) => string;
}) {
  const brand = chrome.headerBrand?.trim() || siteName;
  const pageLinks = pages.map((page) => ({ label: page.title || 'Page', url: page.is_homepage ? '/' : '/' + (page.slug || '') }));
  const sectionByType: { label: string; url: string }[] = [];
  const sectionTypes = new Set((sections || []).map((section) => (section.type || '').toLowerCase()));
  if ((sectionTypes.has('text') || sectionTypes.has('about')) && !pageLinks.some((item) => /about/i.test(item.label))) sectionByType.push({ label: 'About', url: '#about' });
  if (['services', 'menu', 'products', 'properties', 'courses'].some((type) => sectionTypes.has(type)) && !pageLinks.some((item) => /service|shop|menu/i.test(item.label))) sectionByType.push({ label: listingLabel(sectionTypes, industry), url: '#services' });
  if (sectionTypes.has('contact') && !pageLinks.some((item) => /contact/i.test(item.label))) sectionByType.push({ label: 'Contact', url: '#contact' });
  const customLinks = parseLinks(chrome.headerLinks);
  const links = [...pageLinks, ...sectionByType, ...customLinks]
    .filter((item, index, all) => all.findIndex((candidate) => candidate.url === item.url || candidate.label.toLowerCase() === item.label.toLowerCase()) === index)
    .slice(0, 6);
  if (!links.length) links.push({ label: 'Contact', url: '#contact' });
  return <header className={[styles.header, styles.customerHeader, chrome.headerStyle === 'mifi' ? styles.headerMifi : ''].join(' ')} style={{ background: typeof chrome.headerBackground === 'string' ? chrome.headerBackground : undefined, color: typeof chrome.headerTextColor === 'string' ? chrome.headerTextColor : undefined }}>
      <a className={styles.brandLockup} href={safeHref('/')} aria-label={brand + ' home'}>
        {chrome.headerLogoUrl ? <img className={styles.headerLogo} src={chrome.headerLogoUrl} alt="" /> : <span className={styles.brandMark} aria-hidden="true">{brand.trim().charAt(0).toUpperCase()}</span>}
        <span className={styles.brandName}>{brand}</span>
      </a>
      <nav className={styles.headerNav} aria-label="Main navigation">
        {links.map((link, index) => <a key={index} href={safeHref(link.url)}>{link.label}</a>)}
        <a className={styles.headerCta} href={safeHref(chrome.headerCtaUrl || '#contact')}>{chrome.headerCta?.trim() || headerPrompt(new Set((sections || []).map((section) => (section.type || '').toLowerCase())))}<span aria-hidden="true">↗</span></a>
      </nav>
    </header>;
}

export function SiteFooter({ siteName, industry, pages, sections = [], contact, chrome, safeHref, showBadge = false }: {
  showBadge?: boolean;
  siteName: string;
  industry?: string;
  pages: SitePage[];
  sections?: SiteSection[];
  contact: ContactInfo;
  chrome: ChromeSettings;
  safeHref: (value: unknown) => string;
}) {
  const brand = chrome.headerBrand?.trim() || siteName;
  const pageLinks = pages.map((page) => ({ label: page.title || 'Page', url: page.is_homepage ? '/' : '/' + (page.slug || '') }));
  const sectionLinks: { label: string; url: string }[] = [];
  const sectionTypes = new Set(sections.map((section) => (section.type || '').toLowerCase()));
  if (sectionTypes.has('text') || sectionTypes.has('about')) sectionLinks.push({ label: 'About', url: '#about' });
  if (['services', 'menu', 'products', 'properties', 'courses'].some((type) => sectionTypes.has(type))) sectionLinks.push({ label: listingLabel(sectionTypes, industry), url: '#services' });
  if (sectionTypes.has('contact')) sectionLinks.push({ label: 'Contact', url: '#contact' });
  const footerLinks = parseLinks(chrome.footerLinks);
  const phoneHref = contact.phone ? 'tel:' + contact.phone.replace(/[^+0-9]/g, '') : '';
  const whatsapp = String(contact.whatsapp || contact.phone || '').replace(/\D/g, '');
  return <footer className={[styles.footer, styles.customerFooter, styles.footerMifi].join(' ')} style={{ background: typeof chrome.footerBackground === 'string' ? chrome.footerBackground : undefined, color: typeof chrome.footerTextColor === 'string' ? chrome.footerTextColor : undefined }}>
      <div className={styles.footerGrid}>
        <div className={styles.footerIntro}>
          <a className={styles.footerBrand} href={safeHref('/')}>
            {chrome.headerLogoUrl ? <img className={styles.footerLogo} src={chrome.headerLogoUrl} alt="" /> : <span className={styles.footerBrandMark} aria-hidden="true">{brand.trim().charAt(0).toUpperCase()}</span>}
            <strong>{brand}</strong>
          </a>
          <p>{chrome.footerText?.trim() || 'Thoughtful service, clear communication, and practical support for every step ahead.'}</p>
        </div>
        <div className={styles.footerColumn}>
          <h2>Explore</h2>
          <nav className={styles.footerNav} aria-label="Footer navigation">
            {[...pageLinks, ...sectionLinks].filter((link, index, all) => all.findIndex((other) => other.label.toLowerCase() === link.label.toLowerCase()) === index).slice(0, 5).map((link, index) => <a key={index} href={safeHref(link.url)}>{link.label}</a>)}
            {footerLinks.map((link, index) => <a key={'custom-' + index} href={safeHref(link.url)}>{link.label}</a>)}
          </nav>
        </div>
        <div className={styles.footerColumn}>
          <h2>Get in touch</h2>
          <div className={styles.footerContact}>
            {contact.phone && <a href={phoneHref}>{contact.phone}</a>}
            {contact.email && <a href={'mailto:' + contact.email}>{emailBreak(contact.email)}</a>}
            {contact.address && <span>{contact.address}</span>}
            {!contact.phone && !contact.email && whatsapp.length >= 10 && <a href={'https://wa.me/' + whatsapp} target="_blank" rel="noreferrer">Message us on WhatsApp</a>}
          </div>
        </div>
        <a className={styles.footerAction} href={safeHref(chrome.headerCtaUrl || '#contact')}><span>{footerPrompt(new Set(sections.map((section) => (section.type || '').toLowerCase())))}</span><strong>{chrome.headerCta?.trim() || 'Get in touch'} <span aria-hidden="true">↗</span></strong></a>
      </div>
      <div className={styles.footerBottom}><span>© {new Date().getFullYear()} {brand}. All rights reserved.</span><a href={safeHref('/')}>{siteName}</a>{showBadge && <a href="https://mifitech.top/website-builder" rel="noopener" style={{ opacity: 0.75, fontSize: '0.85em' }}>Made with MifiTech</a>}</div>
    </footer>;
}
