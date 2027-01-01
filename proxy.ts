import { NextRequest, NextResponse } from 'next/server';

const RESERVED_SUBDOMAINS = new Set([
  'www', 'app', 'api', 'admin', 'mail', 'ftp', 'builder', 'dashboard',
  'support', 'help', 'status', 'cdn', 'assets', 'static',
]);
const HTTPS_READY_CUSTOMER_HOSTS = new Set(['cedarco-general.mifitech.top']);

type Route = { slug: string; paid: boolean } | null;
const routeCache = new Map<string, { at: number; route: Route }>();

/** Which site owns this custom domain? Asked of the database, remembered for a minute. */
async function customDomainRoute(host: string): Promise<Route> {
  const hit = routeCache.get(host);
  if (hit && Date.now() - hit.at < 60_000) return hit.route;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let route: Route = null;
  if (base && key) {
    try {
      const r = await fetch(base + '/rest/v1/rpc/builder_domain_route', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_host: host }), cache: 'no-store' });
      if (r.ok) { const rows = await r.json(); if (rows?.[0]?.slug) route = { slug: String(rows[0].slug), paid: !!rows[0].paid }; }
      else return null; // database hiccup: do not remember it
    } catch { return null; }
  }
  if (routeCache.size > 500) routeCache.clear();
  routeCache.set(host, { at: Date.now(), route });
  return route;
}
const isOwnHost = (h: string) => h === 'mifitech.top' || h === 'www.mifitech.top' || h.endsWith('.mifitech.top') || h.endsWith('.vercel.app') || h === 'localhost' || /^[0-9.]+$/.test(h);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const requestHost = request.headers.get('host')?.split(':')[0]?.toLowerCase();
  if (requestHost && HTTPS_READY_CUSTOMER_HOSTS.has(requestHost) && request.nextUrl.protocol !== 'https:') {
    const secureUrl = request.nextUrl.clone();
    secureUrl.protocol = 'https:';
    return NextResponse.redirect(secureUrl, 308);
  }
  if (pathname.startsWith('/s/')) {
    const headers = new Headers(request.headers);
    headers.set('x-mifitech-customer-route', '1');
    return NextResponse.next({ request: { headers } });
  }
  const hostname = requestHost;
  if (hostname && !isOwnHost(hostname)) {
    // A customer's own domain. Only domains we added to the project ever reach this point.
    if (pathname.startsWith('/_next/') || pathname === '/favicon.ico' || /\.[a-z0-9]{2,8}$/i.test(pathname)) return NextResponse.next();
    const route = await customDomainRoute(hostname);
    if (!route) return NextResponse.next();
    if (!route.paid) return NextResponse.redirect('https://' + route.slug + '.mifitech.top' + pathname + request.nextUrl.search, 302);
    const to = request.nextUrl.clone();
    to.pathname = '/s/' + encodeURIComponent(route.slug) + (pathname === '/' ? '' : pathname);
    const h = new Headers(request.headers);
    h.set('x-mifitech-customer-route', '1');
    return NextResponse.rewrite(to, { request: { headers: h } });
  }
  if (!hostname || !hostname.endsWith('.mifitech.top')) return NextResponse.next();

  const slug = hostname.slice(0, -'.mifitech.top'.length);
  // Only route a single-label customer subdomain; never capture reserved hosts.
  if (!slug || slug.includes('.') || RESERVED_SUBDOMAINS.has(slug)) return NextResponse.next();

  // Keep Next assets and real static files on their original paths.
  if (pathname.startsWith('/_next/') || pathname === '/favicon.ico' || /\.[a-z0-9]{2,8}$/i.test(pathname)) return NextResponse.next();

  // Rewrite every customer-domain route, not just the homepage. This lets each
  // customer's pages resolve at clean URLs such as shop.mifitech.top/about.
  const destination = request.nextUrl.clone();
  destination.pathname = '/s/' + encodeURIComponent(slug) + (pathname === '/' ? '' : pathname);
  const headers = new Headers(request.headers);
  headers.set('x-mifitech-customer-route', '1');
  return NextResponse.rewrite(destination, { request: { headers } });
}

export const config = {
  matcher: ['/:path*'],
};
