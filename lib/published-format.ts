/** Display helpers shared by published sites, so every page formats listings the same way. */


/** "₦18500", "18500" and "N18,500" all become "₦18,500". Ranges, "From ₦5,000" and other text are left as typed. */
export function displayPrice(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) return '';
  const match = text.match(/^((?:from|starting at|starts at)\s+)?(₦|NGN|N|\$|£|€)?\s*(\d[\d,]*)(\.\d+)?(\s*\/\s*[a-z ]{2,12})?$/i);
  if (!match) return text;
  const symbol = !match[2] || /^(n|ngn)$/i.test(match[2]) ? '₦' : match[2];
  const whole = Number(match[3].replace(/,/g, ''));
  if (!Number.isFinite(whole)) return text;
  return (match[1] || '') + symbol + whole.toLocaleString('en-NG') + (match[4] || '') + (match[5] ? '/' + match[5].replace(/^\s*\/\s*/, '').trim() : '');
}

export type Listing = { name: string; price: string; details: string };

/**
 * Listings are stored as "Name|Price|Details". Older drafts used "Name — ₦6500: Details",
 * so we read that too instead of showing the whole line as one bold name.
 */
export function parseListing(item: unknown): Listing {
  const raw = typeof item === 'string' ? item : '';
  if (raw.includes('|')) {
    const [name, price = '', ...rest] = raw.split('|');
    return { name: name.trim(), price: price.trim(), details: rest.join('|').trim() };
  }
  const legacy = raw.match(/^(.+?)\s+[—–]\s+((?:₦|NGN|N)?\s*\d[\d,]*(?:\.\d+)?)(?::\s*([\s\S]*))?$/);
  if (legacy) return { name: legacy[1].trim(), price: legacy[2].trim(), details: (legacy[3] || '').trim() };
  return { name: raw.trim(), price: '', details: '' };
}

/** Stock counts can be null or missing for items the owner doesn't track. Only real numbers count. */
export function stockOf(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : undefined;
}

/** Lets long email addresses wrap after the @ instead of mid-word. */
export const emailBreak = (email: string) => email.replace('@', '@\u200b');

/** Small label shown above a section heading. Plain content sections have none, so nobody sees internal names like "TEXT". */
export const KICKERS: Record<string, string> = { features: 'OUR PROMISE', services: 'SERVICES', menu: 'MENU', products: 'SHOP', properties: 'PROPERTIES', courses: 'COURSES', testimonials: 'TESTIMONIALS', faq: 'QUESTIONS', hours: 'OPENING HOURS', booking: 'BOOKING', gallery: 'GALLERY', team: 'OUR TEAM', agents: 'OUR AGENTS', projects: 'OUR WORK', contact: 'CONTACT', enquiry: 'ENQUIRY' };

/** Plain-English names for section types, used in the editor. */
export const SECTION_NAMES: Record<string, string> = { hero: 'Top banner', text: 'Text', services: 'Services', menu: 'Menu', products: 'Products', features: 'Why choose us', contact: 'Contact', cta: 'Call to action', faq: 'FAQ', testimonials: 'Testimonials', gallery: 'Gallery', carousel: 'Carousel', booking: 'Booking', hours: 'Opening hours', team: 'Team', agents: 'Agents', projects: 'Our work', properties: 'Properties', courses: 'Courses', enquiry: 'Enquiry form' };
