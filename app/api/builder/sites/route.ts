import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';
import { buildDraft, parseWizardPayload } from '@/lib/builder-site-draft';
export async function GET() {
  const token = await builderToken(); if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token); if (!user?.id) return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 });
  const response = await builderRest('builder_sites?select=id,name,slug,industry,status,settings,created_at,updated_at&owner_id=eq.' + user.id + '&order=created_at.desc', token);
  const data = await response.json(); return NextResponse.json(response.ok ? data : { error: 'Could not load your websites.' }, { status: response.status });
}
export async function POST(request: Request) {
  const token = await builderToken(); if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token); if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Please check your details and try again.' }, { status: 400 });
  // The step-by-step wizard sends its full set of answers; older callers send only name, slug and industry.
  const wizard = 'tagline' in body ? parseWizardPayload(body) : null;
  if (wizard && !wizard.ok) return NextResponse.json({ error: wizard.error, field: wizard.field }, { status: 400 });
  const draft = wizard && wizard.ok ? buildDraft(wizard.data) : null;
  const name = String(body.name || '').trim().slice(0, 70);
  const industry = String(body.industry || 'General Business').trim().slice(0, 60);
  const slug = String(body.slug || '').toLowerCase().trim().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  if (name.length < 2 || !/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(slug)) return NextResponse.json({ error: 'Enter a website name and a subdomain between 3 and 40 characters.' }, { status: 400 });
  const created = await builderRest('builder_sites?select=id,name,slug,industry,status', token, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ owner_id: user.id, name, slug, industry, status: 'draft', settings: draft ? draft.settings : { businessName: name } }) });
  const sites = await created.json();
  if (!created.ok) return NextResponse.json({ error: created.status === 409 ? 'That subdomain is already taken.' : (sites.message || sites.details || 'Could not create your website.') }, { status: created.status });
  const site = sites[0];
  const content = draft ? draft.content : [{ type: 'hero', title: 'Welcome to ' + name, subtitle: 'A better way to introduce your business online.', button: 'Contact us' }, { type: 'text', title: 'About our business', body: 'Tell visitors what makes your business special.' }, { type: 'services', title: 'What we offer', items: ['Service one', 'Service two', 'Service three'] }, { type: 'contact', title: 'Get in touch', body: 'We would love to hear from you.' }];
  const page = await builderRest('builder_pages', token, { method: 'POST', body: JSON.stringify({ site_id: site.id, slug: 'home', title: 'Home', content_json: content, seo_json: draft ? draft.seo : { title: name, description: 'Welcome to ' + name }, is_homepage: true }) });
  if (!page.ok) return NextResponse.json({ error: 'Website created, but the first page could not be created. Contact support.' }, { status: 500 });
  return NextResponse.json(site, { status: 201 });
}
