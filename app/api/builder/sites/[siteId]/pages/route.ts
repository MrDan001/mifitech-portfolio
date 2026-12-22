import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest } from '@/lib/builder-auth';

export async function POST(request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  const owned = await builderRest('builder_sites?select=id,name,industry&owner_id=eq.' + user.id + '&id=eq.' + encodeURIComponent(siteId), token);
  const sites = await owned.json();
  if (!owned.ok || !sites?.length) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const body = (await request.json().catch(() => ({}))) || {};
  const title = String(body.title || 'New page').trim().slice(0, 70);
  const isStore = body.kind === 'store';
  const slug = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  if (title.length < 2 || !slug || slug === 'home') return NextResponse.json({ error: 'Enter a page name with at least two characters.' }, { status: 400 });
  const pagesResponse = await builderRest('builder_pages?select=id,slug&site_id=eq.' + encodeURIComponent(siteId), token);
  const pages = await pagesResponse.json();
  if (!pagesResponse.ok) return NextResponse.json({ error: 'Could not check existing pages.' }, { status: pagesResponse.status });
  if (pages.length >= 20) return NextResponse.json({ error: 'A website can have up to 20 pages.' }, { status: 400 });
  if (pages.some((page: any) => page.slug === slug)) return NextResponse.json({ error: 'A page with that name already exists.' }, { status: 409 });
  const created = await builderRest('builder_pages?select=*', token, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      site_id: siteId,
      slug,
      title,
      content_json: isStore ? [
        { type: 'hero', title: 'Find your next favourite', subtitle: 'Thoughtful products, selected with care. Browse the collection and order directly with our team.', button: 'Explore the collection', buttonUrl: '#services' },
        { type: 'products', title: 'Shop the collection', subtitle: 'Discover the pieces customers come back for.', items: ['Everyday essential|₦12,500|A considered staple, made for daily use.','Studio favourite|₦18,000|A customer-loved pick with thoughtful details.','The signature set|₦32,000|A ready-to-gift collection of our best-loved pieces.'], images: [], stockCounts: [12, 8, 5], lowStockThresholds: [3, 3, 2] },
        { type: 'features', title: 'Thoughtful details. A smoother way to shop.', items: ['Picked with care|Useful, well-made finds chosen for the everyday.','Easy from the start|A clear, simple way to order and arrange local delivery.','Real people, here to help|Ask us anything and we’ll help you choose with confidence.'] },
        { type: 'contact', title: 'Need a hand choosing?', body: 'Message our team and we will help you find the right fit.' }
      ] : [
        { type: 'hero', title, subtitle: 'Introduce this page to your visitors.' },
        { type: 'text', title: 'Tell your story', body: 'Add useful details for your customers here.' },
        { type: 'contact', title: 'Get in touch', body: 'We would love to hear from you.' }
      ],
      seo_json: { title: title + ' | ' + sites[0].name, description: 'Learn more about ' + title + ' at ' + sites[0].name + '.' },
      is_homepage: false
    })
  });
  const rows = await created.json();
  if (!created.ok || !rows?.length) return NextResponse.json({ error: 'Could not create this page.' }, { status: created.status || 500 });
  return NextResponse.json({ page: rows[0] }, { status: 201 });
}
