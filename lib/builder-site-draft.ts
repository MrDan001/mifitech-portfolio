// Path: lib/builder-site-draft.ts
import { CATEGORIES, FONTS, PALETTES, ctaFor, filledServices, formatPrice, sanitizeData, STEPS, validateStep } from '../app/builder/new/wizard-config';
import type { WizardData } from '../app/builder/new/wizard-config';

export type DraftBlock = { type: string; title: string; subtitle?: string; body?: string; items?: string[]; images?: (string | null)[]; button?: string };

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

  const servicesTitle = industry === 'Food & Hospitality' ? 'Our menu' : industry === 'Retail & Ecommerce' ? 'Our products' : 'What we offer';
  const items = filledServices(d.services).map((s) => {
    const price = formatPrice(s.price);
    return s.name.trim() + (price ? ' — ' + price : '') + (s.description.trim() ? ': ' + s.description.trim() : '');
  });

  const contactLines = [
    'Phone: ' + d.phone.trim(),
    whatsapp ? 'WhatsApp: ' + whatsapp : '',
    'Email: ' + d.email.trim(),
    'Address: ' + d.address.trim(),
    instagram ? 'Instagram: @' + instagram : '',
  ].filter(Boolean);

  const content: DraftBlock[] = [
    { type: 'hero', title: d.tagline.trim(), subtitle: clip(d.about, 140), button: ctaFor(industry) },
    { type: 'text', title: 'About ' + d.name, body: d.about.trim() },
    { type: 'services', title: servicesTitle, items, images: filledServices(d.services).map((service) => service.image || null) },
    { type: 'contact', title: 'Get in touch', body: contactLines.join('\n') },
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
