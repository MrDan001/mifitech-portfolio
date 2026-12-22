// Path: lib/builder-site-draft.ts
import { CATEGORIES, FONTS, PALETTES, ctaFor, filledServices, formatPrice, sanitizeData, STEPS, validateStep } from '../app/builder/new/wizard-config';
import type { WizardData } from '../app/builder/new/wizard-config';

export type DraftBlock = { type: string; title: string; subtitle?: string; body?: string; items?: string[]; images?: (string | null)[]; stockCounts?: number[]; lowStockThresholds?: number[]; button?: string; buttonUrl?: string };

export type SiteDraft = {
  settings: Record<string, unknown>;
  content: DraftBlock[];
  seo: { title: string; description: string };
};

/**
 * Re-checks everything the wizard collected. The browser already validates, but the
 * server never trusts it: every step is validated again on the cleaned data.
 */
export function parseWizardPayload(body: unknown): { ok: true; data: WizardData } | { ok: false; error: string; field?: string } {
  const data = sanitizeData(body);
  data.name = data.name.trim();
  data.slug = data.slug.toLowerCase().trim();
  data.services = filledServices(data.services).map((s) => ({ name: s.name.trim(), price: s.price.trim(), description: s.description.trim(), image: s.image || '' }));
  for (let i = 0; i < STEPS.length - 1; i++) {
    const errors = validateStep(STEPS[i].id, data);
    const field = Object.keys(errors)[0];
    if (field) return { ok: false, error: errors[field] as string, field };
  }
  return { ok: true, data };
}

const clip = (text: string, max: number) => {
  const t = text.trim().replace(/\s+/g, ' ');
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), Math.floor(max * 0.6))).replace(/[,.;:\s]+$/, '') + '…';
};

export function buildDraft(d: WizardData): SiteDraft {
  const palette = PALETTES.find((p) => p.id === d.paletteId) || PALETTES[0];
  const font = FONTS.find((f) => f.id === d.fontId) || FONTS[0];
  const industry = CATEGORIES.some((c) => c.name === d.industry) ? d.industry : 'General Business';
  const instagram = d.instagram.trim().replace(/^@/, '');
  const whatsapp = d.whatsapp.trim();

  const itemRecords = filledServices(d.services).map((service) => ({
    name: service.name.trim(),
    price: formatPrice(service.price),
    description: service.description.trim(),
    image: service.image || null,
  }));
  const items = itemRecords.map((item) => [item.name, item.price, item.description].join('|'));
  const itemImages = itemRecords.map((item) => item.image);
  const offeringsType = industry === 'Retail & Ecommerce' ? 'products'
    : industry === 'Food & Hospitality' ? 'menu'
    : industry === 'Real Estate' ? 'properties'
    : industry === 'Education' ? 'courses'
    : industry === 'Technology' ? 'services'
    : 'services';
  const offeringsTitle = industry === 'Retail & Ecommerce' ? 'Shop our products'
    : industry === 'Food & Hospitality' ? 'Our menu'
    : industry === 'Professional Services' ? 'Our services'
    : industry === 'Beauty & Wellness' ? 'Treatments and services'
    : industry === 'Real Estate' ? 'Available properties'
    : industry === 'Education' ? 'Courses and programmes'
    : industry === 'Technology' ? 'Solutions and services'
    : 'What we offer';
  const offeringBlock: DraftBlock = { type: offeringsType, title: offeringsTitle, items, images: itemImages };
  const nicheBlocks: DraftBlock[] = industry === 'Beauty & Wellness'
    ? [{ type: 'booking', title: 'Request an appointment', body: 'Tell us which treatment you are interested in and when you would like to visit.', button: 'Request an appointment' }]
    : industry === 'Education'
      ? [{ type: 'faq', title: 'Enrolment questions', items: ['How do I ask about a course?|Contact our team and tell us which course you are interested in.', 'Can I ask about course dates and fees?|Send us an enquiry and we will share the current details.'] }]
      : industry === 'Real Estate'
        ? [{ type: 'agents', title: 'Talk to our property team', body: 'Ask about availability, viewing times, location and the next steps for a property.' }]
        : industry === 'Professional Services'
          ? [{ type: 'features', title: 'How we work', items: ['Understand your needs', 'Agree on a clear scope', 'Deliver the agreed work'] }]
          : industry === 'Technology'
            ? [{ type: 'features', title: 'Technology support for your business', items: ['Practical recommendations', 'Implementation support', 'Ongoing help when you need it'] }]
            : industry === 'Food & Hospitality'
              ? [{ type: 'features', title: 'Visit or place an order', items: ['Ask about today’s menu', 'Check availability before visiting', 'Contact us to place an order'] }]
              : industry === 'Retail & Ecommerce'
                ? [{ type: 'features', title: 'Shop with confidence', items: ['Ask us about product availability', 'Get help choosing the right item', 'Contact us about delivery'] }]
                : [{ type: 'features', title: 'Why customers choose us', items: ['Clear communication', 'Friendly, helpful service', 'A straightforward way to get started'] }];
  const heroButton = ctaFor(industry);

  const contactLines = [
    'Phone: ' + d.phone.trim(),
    whatsapp ? 'WhatsApp: ' + whatsapp : '',
    'Email: ' + d.email.trim(),
    'Address: ' + d.address.trim(),
    instagram ? 'Instagram: @' + instagram : '',
  ].filter(Boolean);

  const content: DraftBlock[] = [
    { type: 'hero', title: d.tagline.trim(), subtitle: clip(d.about, 140), button: heroButton },
    { type: 'text', title: 'About ' + d.name, body: d.about.trim() },
    offeringBlock,
    ...nicheBlocks,
    { type: 'contact', title: industry === 'Real Estate' ? 'Contact our property team' : industry === 'Education' ? 'Ask about enrolment' : 'Get in touch', body: contactLines.join('\n') },
  ];

  return {
    settings: {
      businessName: d.name,
      city: d.city.trim(),
      tagline: d.tagline.trim(),
      industry,
      contact: { phone: d.phone.trim(), whatsapp, email: d.email.trim(), address: d.address.trim(), instagram },
      theme: { paletteId: palette.id, fontId: font.id, primary: palette.primary, accent: palette.accent, background: palette.background, ink: palette.ink },
      wizardVersion: 1,
    },
    content,
    seo: { title: d.name + ' | ' + d.city.trim(), description: clip(d.about, 155) },
  };
}
