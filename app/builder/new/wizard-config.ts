import { displayPrice } from '@/lib/published-format';
// Path: app/builder/new/wizard-config.ts
export type StepId = 'basics' | 'category' | 'contact' | 'offerings' | 'look' | 'story' | 'review';

export type Service = { name: string; price: string; description: string; image?: string };

export type WizardData = {
  name: string;
  slug: string;
  city: string;
  industry: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  services: Service[];
  paletteId: string;
  fontId: string;
  tagline: string;
  about: string;
  instagram: string;
};

export type Errors = Partial<Record<string, string>>;

export const STEPS: { id: StepId; label: string; title: string; subtitle: string }[] = [
  { id: 'basics', label: 'Basics', title: 'Let’s name your business', subtitle: 'This is how customers will find you. You can change the text later, so pick something you like now.' },
  { id: 'category', label: 'Category', title: 'What kind of business is it?', subtitle: 'We use this to suggest the right sections, wording and layout for your first draft. Pick the closest match.' },
  { id: 'contact', label: 'Contact', title: 'How can customers reach you?', subtitle: 'These details appear on your website so people can call, message or visit you.' },
  { id: 'offerings', label: 'Offerings', title: 'What do you offer?', subtitle: 'List your products or services. Add at least one to continue. You can add photos and more items later.' },
  { id: 'look', label: 'Look & feel', title: 'Choose your look and feel', subtitle: 'Pick a palette and a font style for your website.' },
  { id: 'story', label: 'Story', title: 'Tell your story', subtitle: 'A few words that make customers trust you. Your tagline becomes your homepage headline.' },
  { id: 'review', label: 'Review', title: 'Review and create your website', subtitle: 'Check your details, then we’ll build your first draft. You can change anything later in the editor.' },
];

export const CATEGORIES = [
  { name: 'General Business', note: 'Any small business or brand' },
  { name: 'Retail & Ecommerce', note: 'Shops, fashion, online stores' },
  { name: 'Professional Services', note: 'Consultants, firms, agencies' },
  { name: 'Food & Hospitality', note: 'Bakeries, restaurants, hotels' },
  { name: 'Beauty & Wellness', note: 'Salons, spas, fitness' },
  { name: 'Real Estate', note: 'Agents, properties, rentals' },
  { name: 'Education', note: 'Schools, tutors, courses' },
  { name: 'Technology', note: 'Software, IT, digital' },
];

export const PALETTES = [
  { id: 'harvest', name: 'Harvest', primary: '#8A3B12', accent: '#E8A33D', background: '#FFF7EA', ink: '#2A1A10' },
  { id: 'lagos-night', name: 'Lagos Night', primary: '#1E2A4A', accent: '#F2B544', background: '#F5F6FA', ink: '#111827' },
  { id: 'emerald-fresh', name: 'Emerald Fresh', primary: '#0F5C4A', accent: '#E9B44C', background: '#F3FAF6', ink: '#10231D' },
  { id: 'rose-studio', name: 'Rose Studio', primary: '#9D2A5B', accent: '#F4A6B8', background: '#FFF5F7', ink: '#2B1020' },
  { id: 'ocean-calm', name: 'Ocean Calm', primary: '#0B5C8E', accent: '#4FC3C7', background: '#F0F8FB', ink: '#0E2233' },
  { id: 'charcoal-gold', name: 'Charcoal & Gold', primary: '#1F1F1F', accent: '#C9A227', background: '#FAF8F2', ink: '#141414' },
];

export const FONTS = [
  { id: 'modern', name: 'Modern Sans', stack: 'var(--wz-body, Manrope), sans-serif', note: 'Clean and professional' },
  { id: 'classic', name: 'Classic Serif', stack: "var(--wz-serif, 'Playfair Display'), serif", note: 'Elegant and trusted' },
  { id: 'friendly', name: 'Friendly Rounded', stack: 'var(--wz-rounded, Nunito), sans-serif', note: 'Warm and approachable' },
];

/** Button wording for the preview, based on the chosen category. */
export function ctaFor(industry: string) {
  if (industry === 'Food & Hospitality') return 'Order now';
  if (industry === 'Retail & Ecommerce') return 'Shop now';
  if (industry === 'Beauty & Wellness') return 'Book an appointment';
  if (industry === 'Professional Services') return 'Request a consultation';
  if (industry === 'Real Estate') return 'Explore properties';
  if (industry === 'Education') return 'Explore courses';
  if (industry === 'Technology') return 'Explore solutions';
  return 'Get in touch';
}


export const INDUSTRY_COPY: Record<string, { offeringLabel:string; offeringSingular:string; itemPlaceholder:string; priceLabel:string; descriptionLabel:string; navLabel:string; previewHeadline:string; previewIntro:string; draftSectionTitle:string }> = {
  'General Business': { offeringLabel:'Products and services', offeringSingular:'item', itemPlaceholder:'e.g. Business consulting', priceLabel:'Price or starting rate', descriptionLabel:'Short description', navLabel:'Services', previewHeadline:'A business customers can count on', previewIntro:'Show visitors what you do and how to reach you.', draftSectionTitle:'What we offer' },
  'Retail & Ecommerce': { offeringLabel:'Products', offeringSingular:'product', itemPlaceholder:'e.g. Handwoven tote bag', priceLabel:'Product price', descriptionLabel:'Product details', navLabel:'Shop', previewHeadline:'Find something you will love', previewIntro:'Browse products from this store and ask about availability.', draftSectionTitle:'Shop our products' },
  'Professional Services': { offeringLabel:'Services', offeringSingular:'service', itemPlaceholder:'e.g. Business registration support', priceLabel:'Price or starting rate', descriptionLabel:'What is included', navLabel:'Services', previewHeadline:'Expert support for your next step', previewIntro:'Explain the work you do and how a client can get started.', draftSectionTitle:'Our services' },
  'Food & Hospitality': { offeringLabel:'Menu items or experiences', offeringSingular:'menu item', itemPlaceholder:'e.g. Jollof rice and grilled chicken', priceLabel:'Menu price', descriptionLabel:'Ingredients or details', navLabel:'Menu', previewHeadline:'Good food, made with care', previewIntro:'See what is on the menu and contact the kitchen to order.', draftSectionTitle:'Our menu' },
  'Beauty & Wellness': { offeringLabel:'Treatments and services', offeringSingular:'treatment', itemPlaceholder:'e.g. Natural hair styling', priceLabel:'Price or starting rate', descriptionLabel:'Treatment details', navLabel:'Treatments', previewHeadline:'Make time for your wellbeing', previewIntro:'Explore treatments and request an appointment that suits you.', draftSectionTitle:'Treatments and services' },
  'Real Estate': { offeringLabel:'Properties or listings', offeringSingular:'listing', itemPlaceholder:'e.g. Two-bedroom flat in Ikeja', priceLabel:'Sale price or rent', descriptionLabel:'Location and property details', navLabel:'Properties', previewHeadline:'Find a place that fits your plans', previewIntro:'Browse property listings and ask the agent for details.', draftSectionTitle:'Available properties' },
  Education: { offeringLabel:'Courses and programmes', offeringSingular:'course', itemPlaceholder:'e.g. WAEC mathematics tutoring', priceLabel:'Course fee', descriptionLabel:'Who it is for and what is covered', navLabel:'Courses', previewHeadline:'Learn with a clear plan', previewIntro:'Explore courses and contact the school to ask about enrolment.', draftSectionTitle:'Courses and programmes' },
  Technology: { offeringLabel:'Solutions and services', offeringSingular:'solution', itemPlaceholder:'e.g. Managed IT support', priceLabel:'Price or starting rate', descriptionLabel:'What the solution covers', navLabel:'Solutions', previewHeadline:'Technology that moves work forward', previewIntro:'See how this team can help your business work better.', draftSectionTitle:'Solutions and services' },
};
export const STORY_HINTS: Record<string, { tagline: string; about: string }> = {
  'General Business': { tagline: 'e.g. Reliable help, done properly.', about: 'e.g. We are a small team in Port Harcourt helping local businesses with…' },
  'Retail & Ecommerce': { tagline: 'e.g. Handmade bags for everyday life.', about: 'e.g. We design and sell…. Every item is checked before it ships and we deliver across Nigeria.' },
  'Professional Services': { tagline: 'e.g. Clear advice for growing businesses.', about: 'e.g. We help small businesses with… Our team has X years of experience in…' },
  'Food & Hospitality': { tagline: 'e.g. Freshly cooked, every single day.', about: 'e.g. We cook… using fresh ingredients. Visit us, order for delivery or book us for events.' },
  'Beauty & Wellness': { tagline: 'e.g. Look good, feel even better.', about: 'e.g. Our studio offers… in a calm, clean space. Book ahead to get your preferred time.' },
  'Real Estate': { tagline: 'e.g. Find your next home with confidence.', about: 'e.g. We list and manage homes and land in… Every property is inspected before we advertise it.' },
  Education: { tagline: 'e.g. Learning that gets results.', about: 'e.g. We teach… to students aged… Classes run on weekdays and weekends, in person and online.' },
  Technology: { tagline: 'e.g. Technology that keeps you moving.', about: 'e.g. We build and support… for businesses in… Our team handles setup, training and ongoing support.' },
};
export function industryCopy(industry:string) { return INDUSTRY_COPY[industry] || INDUSTRY_COPY['General Business']; }

/** "25,000" becomes "₦25,000"; anything else the user typed is shown as written. */
export function formatPrice(price: string) {
  const p = price.trim();
  if (!p) return '';
  if (!/^[\d][\d,.\s]*$/.test(p)) return p;
  const compact = p.replace(/\s/g, '');
  const grouped = displayPrice(compact);
  return grouped.startsWith('₦') ? grouped : '₦' + p;
}

export const EMPTY_DATA: WizardData = {
  name: '',
  slug: '',
  city: '',
  industry: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  services: [{ name: '', price: '', description: '' }],
  paletteId: '',
  fontId: '',
  tagline: '',
  about: '',
  instagram: '',
};

/** Fields that must be filled before Continue unlocks, per step. */
export const REQUIRED: Record<StepId, string[]> = {
  basics: ['name', 'slug', 'city'],
  category: ['industry'],
  contact: ['phone', 'email', 'address'],
  offerings: ['services'],
  look: ['paletteId', 'fontId'],
  story: ['tagline', 'about'],
  review: [],
};

export const FIELD_LABELS: Record<string, string> = {
  name: 'Business name',
  slug: 'Website address',
  city: 'Town or city',
  industry: 'Business category',
  phone: 'Phone number',
  whatsapp: 'WhatsApp number',
  email: 'Business email',
  address: 'Business address',
  services: 'At least one product or service',
  paletteId: 'Brand palette',
  fontId: 'Font style',
  tagline: 'Tagline',
  about: 'About your business',
  instagram: 'Instagram handle',
};

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** Addresses we keep for ourselves (system and email-style subdomains). */
export const RESERVED_SLUGS = ['www', 'mail', 'email', 'api', 'app', 'admin', 'builder', 'dashboard', 'blog', 'support', 'help', 'ftp', 'smtp', 'imap', 'pop', 'cdn', 'static', 'assets', 'status', 'dev', 'staging', 'test', 'demo', 'login', 'signup', 'account', 'billing', 'mifitech', 'ns1', 'ns2'];
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const slugFromName = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
export const cleanSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').slice(0, 40);
const digits = (v: string) => v.replace(/\D/g, '');

export function filledServices(services: Service[]) {
  return services.filter((s) => s.name.trim().length >= 2);
}

export function validateStep(id: StepId, d: WizardData): Errors {
  const e: Errors = {};
  if (id === 'basics') {
    const name = d.name.trim();
    if (name.length < 2) e.name = 'Enter your business name (at least 2 characters).';
    else if (name.length > 70) e.name = 'Keep the name under 70 characters.';
    if (!SLUG_RE.test(d.slug)) e.slug = 'Use 3 to 40 letters, numbers or hyphens. It can’t start or end with a hyphen.';
    else if (RESERVED_SLUGS.includes(d.slug)) e.slug = 'That address is reserved. Try another one.';
    if (d.city.trim().length < 2) e.city = 'Enter the town or city you operate from.';
  }
  if (id === 'category') {
    if (!CATEGORIES.some((c) => c.name === d.industry)) e.industry = 'Choose the category that fits best.';
  }
  if (id === 'contact') {
    if (digits(d.phone).length < 10) e.phone = 'Enter a phone number with at least 10 digits.';
    if (d.whatsapp.trim() && digits(d.whatsapp).length < 10) e.whatsapp = 'Enter a WhatsApp number with at least 10 digits, or leave it empty.';
    if (!EMAIL_RE.test(d.email.trim())) e.email = 'Enter a valid email address, for example name@business.com.';
    if (d.address.trim().length < 5) e.address = 'Enter your business address or area.';
  }
  if (id === 'offerings') {
    if (filledServices(d.services).length < 1) e.services = 'Add at least one product or service with a name.';
  }
  if (id === 'look') {
    if (!PALETTES.some((p) => p.id === d.paletteId)) e.paletteId = 'Pick a brand palette.';
    if (!FONTS.some((f) => f.id === d.fontId)) e.fontId = 'Pick a font style.';
  }
  if (id === 'story') {
    const t = d.tagline.trim().length;
    if (t < 3) e.tagline = 'Write a short tagline (at least 3 characters).';
    else if (t > 60) e.tagline = 'Keep the tagline under 60 characters.';
    const a = d.about.trim().length;
    if (a < 40) e.about = 'Write at least 40 characters about your business (' + a + ' so far).';
    else if (a > 400) e.about = 'Keep this under 400 characters.';
    if (d.instagram.trim() && !/^@?[A-Za-z0-9._]{1,30}$/.test(d.instagram.trim())) e.instagram = 'Use letters, numbers, dots or underscores only.';
  }
  return e;
}

export const isStepComplete = (id: StepId, d: WizardData) => Object.keys(validateStep(id, d)).length === 0;

/** Index of the first step that still has errors; the last step if everything before it is valid. */
export function firstIncompleteStep(d: WizardData): number {
  for (let i = 0; i < STEPS.length - 1; i++) if (!isStepComplete(STEPS[i].id, d)) return i;
  return STEPS.length - 1;
}

export function requiredProgress(id: StepId, d: WizardData) {
  const errors = validateStep(id, d);
  const keys = REQUIRED[id];
  const missing = keys.filter((k) => errors[k]);
  return { total: keys.length, done: keys.length - missing.length, missing };
}

/** Merge unknown stored data over the defaults, keeping only fields of the right type. */
export function sanitizeData(raw: unknown): WizardData {
  const out: WizardData = { ...EMPTY_DATA, services: [{ name: '', price: '', description: '' }] };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  (Object.keys(EMPTY_DATA) as (keyof WizardData)[]).forEach((k) => {
    if (k === 'services') return;
    if (typeof r[k] === 'string') (out as Record<string, unknown>)[k] = (r[k] as string).slice(0, 600);
  });
  if (Array.isArray(r.services)) {
    const list = r.services
      .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
      .slice(0, 12)
      .map((s) => ({
        name: typeof s.name === 'string' ? s.name.slice(0, 80) : '',
        price: typeof s.price === 'string' ? s.price.slice(0, 30) : '',
        description: typeof s.description === 'string' ? s.description.slice(0, 160) : '',
        image: typeof s.image === 'string' && s.image.startsWith('data:image/') ? s.image.slice(0, 420000) : '',
      }));
    if (list.length) out.services = list;
  }
  return out;
}
