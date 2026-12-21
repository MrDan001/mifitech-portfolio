#!/usr/bin/env node
// Path: scripts/seed-sample-site.mjs
//
// Builds one complete sample website inside an EXISTING MifiTech Builder account,
// using the builder's own API (the same calls the wizard and the editor make):
//   sign in -> create site (wizard payload) -> add pages -> fill every page,
//   branding, header and footer in one save -> publish.
//
// Your password is typed into this terminal only. It is sent to the builder's login
// endpoint and nowhere else.
//
// Usage (Node 18 or newer):
//   node scripts/seed-sample-site.mjs
//   node scripts/seed-sample-site.mjs --base https://mifitech.top --slug sweetcrumb
//   node scripts/seed-sample-site.mjs --no-publish        (leave it as a draft)
//
// Optional environment variables: MIFI_EMAIL, MIFI_PASSWORD, MIFI_BASE.

import readline from 'node:readline';

// ---------- arguments ----------
const args = process.argv.slice(2);
const flag = (name) => args.includes('--' + name);
const option = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};
const BASE = String(option('base', process.env.MIFI_BASE || 'https://mifitech.top')).replace(/\/+$/, '');
const BASE_SLUG = String(option('slug', 'sweetcrumb')).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32) || 'sweetcrumb';
const PUBLISH = !flag('no-publish');

if (flag('help') || flag('h')) {
  console.log('Usage: node scripts/seed-sample-site.mjs [--base URL] [--slug address] [--no-publish]');
  process.exit(0);
}
if (typeof fetch !== 'function') {
  console.error('This script needs Node 18 or newer (global fetch).');
  process.exit(1);
}

// ---------- terminal prompts ----------
function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (text) => { if (text.includes(question)) process.stdout.write(question); };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

// ---------- tiny cookie jar + API helper ----------
const jar = new Map();
const cookieHeader = () => [...jar].map(([k, v]) => k + '=' + v).join('; ');
function remember(response) {
  const lines = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
  for (const line of lines) {
    const [pair] = line.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
}
async function api(method, path, body) {
  const response = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(jar.size ? { Cookie: cookieHeader() } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  remember(response);
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}
const fail = (message) => { console.error('\n✗ ' + message); process.exit(1); };
const step = (message) => console.log('• ' + message);

// ---------- the sample business: Sweet Crumb Bakery, Port Harcourt ----------
// Wording only. Phone, email and address are made-up sample details.
const WIZARD = {
  name: 'Sweet Crumb Bakery',
  slug: BASE_SLUG,
  city: 'Port Harcourt',
  industry: 'Food & Hospitality',
  phone: '+234 803 555 0142',
  whatsapp: '+234 803 555 0142',
  email: 'hello@sweetcrumb.example',
  address: '12 Aba Road, GRA Phase 2, Port Harcourt, Rivers State',
  services: [
    { name: 'Celebration cakes', price: '25000', description: 'Custom birthday and wedding cakes, made to order', image: '' },
    { name: 'Fresh bread', price: '1500', description: 'Baked every morning from 6am', image: '' },
    { name: 'Pastry boxes', price: '8000', description: 'Meat pies, sausage rolls and doughnuts', image: '' },
    { name: 'Cupcake dozen', price: '12000', description: 'Twelve cupcakes in your choice of flavours', image: '' },
  ],
  paletteId: 'harvest',
  fontId: 'classic',
  tagline: 'Freshly baked in Port Harcourt, every morning',
  about: 'Sweet Crumb Bakery bakes fresh cakes, bread and pastries every morning in Port Harcourt. Order for birthdays, weddings, church events and office parties, with delivery across the city.',
  instagram: '@sweetcrumb.ph',
};

const PALETTE = { primary: '#8A3B12', accent: '#E8A33D', background: '#FFF7EA', ink: '#2A1A10' };
const CONTACT_LINES = [
  'Phone: +234 803 555 0142',
  'WhatsApp: +234 803 555 0142',
  'Email: hello@sweetcrumb.example',
  'Address: 12 Aba Road, GRA Phase 2, Port Harcourt, Rivers State',
  'Instagram: @sweetcrumb.ph',
].join('\n');

const MENU_ITEMS = [
  'Celebration cakes|₦25,000|Custom birthday and wedding cakes, made to order',
  'Fresh bread|₦1,500|Baked every morning from 6am',
  'Pastry boxes|₦8,000|Meat pies, sausage rolls and doughnuts',
  'Cupcake dozen|₦12,000|Twelve cupcakes in your choice of flavours',
  'Small chops platter|₦15,000|Spring rolls, samosa, puff-puff and chicken wings',
  'Zobo and chapman|₦2,000|Chilled drinks by the bottle',
];

// Content for each page, keyed by page slug. Block shapes are the ones the editor and published site use.
const PAGES = {
  home: {
    title: 'Home',
    seo: { title: 'Sweet Crumb Bakery | Port Harcourt', description: 'Fresh cakes, bread and pastries baked every morning in Port Harcourt. Order on WhatsApp.' },
    blocks: [
      { type: 'hero', title: WIZARD.tagline, subtitle: 'Cakes, bread and pastries for every celebration, made fresh and delivered across the city.', button: 'Order on WhatsApp', buttonUrl: 'https://wa.me/2348035550142', alignment: 'center' },
      { type: 'text', title: 'About Sweet Crumb Bakery', body: WIZARD.about, alignment: 'center' },
      { type: 'menu', title: 'Our menu', items: MENU_ITEMS.slice(0, 4), layout: 'cards', alignment: 'center' },
      { type: 'testimonials', title: 'What customers say', items: ['The birthday cake was beautiful and tasted even better. Everyone asked where it came from.', 'Fresh bread every morning and delivery on time. Our office order is now weekly.', 'Our wedding small chops were a hit. Thank you, Sweet Crumb!'], alignment: 'center' },
      { type: 'hours', title: 'Opening hours', body: 'Monday to Saturday: 7:00 AM to 8:00 PM\nSunday: 12:00 PM to 6:00 PM', alignment: 'center' },
      { type: 'contact', title: 'Get in touch', body: CONTACT_LINES, alignment: 'center' },
    ],
  },
  menu: {
    title: 'Menu',
    seo: { title: 'Menu | Sweet Crumb Bakery', description: 'Cakes, bread, pastries, small chops and drinks from Sweet Crumb Bakery in Port Harcourt, with prices.' },
    blocks: [
      { type: 'hero', title: 'Our full menu', subtitle: 'Everything is baked fresh. Tap Order on WhatsApp under any item.', alignment: 'center' },
      { type: 'menu', title: 'Cakes and bakes', items: MENU_ITEMS.slice(0, 4), layout: 'cards', alignment: 'center' },
      { type: 'menu', title: 'Party and drinks', items: MENU_ITEMS.slice(4), layout: 'cards', alignment: 'center' },
      { type: 'faq', title: 'Ordering questions', items: ['How far ahead should I order a cake?|Please order custom cakes at least 3 days before your event.', 'Do you deliver?|Yes, we deliver across Port Harcourt. Delivery fee depends on your area.', 'Can I pay on delivery?|Yes for small orders. Cake orders need a 50% deposit to confirm the date.'], alignment: 'left' },
      { type: 'cta', title: 'Ready to order?', body: 'Message us on WhatsApp with what you need and the date.', button: 'Order on WhatsApp', buttonUrl: 'https://wa.me/2348035550142', alignment: 'center' },
    ],
  },
  about: {
    title: 'About',
    seo: { title: 'About | Sweet Crumb Bakery', description: 'The story behind Sweet Crumb Bakery, a family bakery serving Port Harcourt.' },
    blocks: [
      { type: 'hero', title: 'A family bakery with a simple promise', subtitle: 'Good ingredients, early mornings and cakes we are proud to put our name on.', alignment: 'center' },
      { type: 'text', title: 'Our story', body: 'Sweet Crumb started in a home kitchen in Port Harcourt, baking for friends and church events. Today we bake for birthdays, weddings and offices across the city, but we still bake everything fresh each morning.', alignment: 'center' },
      { type: 'features', title: 'Why customers choose us', items: ['Baked fresh every morning|Nothing sits on a shelf overnight', 'Made to order|Cakes designed around your event', 'Delivered with care|Across Port Harcourt, on time'], layout: 'cards', alignment: 'center' },
    ],
  },
  contact: {
    title: 'Contact',
    seo: { title: 'Contact | Sweet Crumb Bakery', description: 'Call, WhatsApp or visit Sweet Crumb Bakery on Aba Road, GRA Phase 2, Port Harcourt.' },
    blocks: [
      { type: 'hero', title: 'Talk to us', subtitle: 'Call, message or visit. We reply quickly during opening hours.', alignment: 'center' },
      { type: 'contact', title: 'Find us', body: CONTACT_LINES, alignment: 'center' },
      { type: 'hours', title: 'Opening hours', body: 'Monday to Saturday: 7:00 AM to 8:00 PM\nSunday: 12:00 PM to 6:00 PM', alignment: 'center' },
    ],
  },
};
const EXTRA_PAGES = ['Menu', 'About', 'Contact'];

// ---------- run ----------
async function main() {
  console.log('MifiTech Builder sample-site seeder');
  console.log('Target: ' + BASE + '\n');

  const email = process.env.MIFI_EMAIL || (await ask('Test account email: '));
  const password = process.env.MIFI_PASSWORD || (await ask('Password (hidden): ', { hidden: true }));
  if (!email || !password) fail('An email and password are needed.');

  step('Signing in');
  const login = await api('POST', '/api/builder/auth/login', { email, password });
  if (!login.ok) fail('Sign-in failed (' + login.status + '): ' + (login.data.error || 'unknown error'));

  step('Creating the website from the wizard answers');
  let created;
  let slug = WIZARD.slug;
  for (let attempt = 0; attempt < 4; attempt++) {
    created = await api('POST', '/api/builder/sites', { ...WIZARD, slug });
    if (created.ok) break;
    if (created.status === 409) { slug = (BASE_SLUG + '-' + Math.floor(1000 + Math.random() * 9000)).slice(0, 40); step('Address taken, trying ' + slug); continue; }
    fail('Could not create the website (' + created.status + '): ' + (created.data.error || 'unknown error') + (created.data.field ? ' [' + created.data.field + ']' : ''));
  }
  if (!created.ok) fail('Could not find a free address. Re-run with --slug something-else.');
  const siteId = created.data.id;

  for (const title of EXTRA_PAGES) {
    step('Adding the ' + title + ' page');
    const added = await api('POST', '/api/builder/sites/' + siteId + '/pages', { title });
    if (!added.ok) fail('Could not add the ' + title + ' page (' + added.status + '): ' + (added.data.error || 'unknown error'));
  }

  step('Reading back the pages');
  const loaded = await api('GET', '/api/builder/sites/' + siteId);
  if (!loaded.ok) fail('Could not read the website back (' + loaded.status + ').');
  const pages = loaded.data.pages || [];

  const payloadPages = pages.map((page) => {
    const plan = PAGES[page.is_homepage ? 'home' : page.slug];
    if (!plan) fail('Unexpected page "' + page.slug + '" found on the new website.');
    return { id: page.id, title: plan.title, content_json: plan.blocks, seo_json: plan.seo };
  });

  const settings = {
    ...(loaded.data.site.settings || {}),
    design: { ...PALETTE, fontId: WIZARD.fontId, width: '1120px', radius: '14px' },
    siteChrome: {
      headerBrand: WIZARD.name,
      headerLogoUrl: '',
      headerBackground: '#ffffff',
      headerLinks: 'Home|/\nMenu|/menu\nAbout|/about\nContact|/contact',
      footerText: WIZARD.name + ' · 12 Aba Road, GRA Phase 2, Port Harcourt · +234 803 555 0142',
      footerLinks: 'Instagram|https://instagram.com/sweetcrumb.ph\nWhatsApp|https://wa.me/2348035550142',
      footerBackground: '#F6EBD9',
    },
  };

  step('Saving all pages, branding, header and footer');
  const saved = await api('POST', '/api/builder/sites/' + siteId + '/save', { pages: payloadPages, settings });
  if (!saved.ok) fail('Save failed (' + saved.status + '): ' + (saved.data.error || 'unknown error'));

  let published = null;
  if (PUBLISH) {
    step('Publishing');
    published = await api('POST', '/api/builder/sites/' + siteId + '/publish');
    if (!published.ok) fail('Publish failed (' + published.status + '): ' + (published.data.error || 'unknown error'));
  }

  console.log('\n✓ Done. "' + WIZARD.name + '" has ' + payloadPages.length + ' pages' + (PUBLISH ? ' and is published.' : ' (left as a draft).'));
  console.log('  Editor:   ' + BASE + '/builder/sites/' + siteId + '/editor');
  if (PUBLISH) {
    console.log('  Live:     https://' + slug + '.mifitech.top');
    console.log('  Fallback: ' + BASE + '/s/' + slug);
    console.log('  Pages:    /menu  /about  /contact');
  }
}

main().catch((error) => fail(error && error.message ? error.message : String(error)));
