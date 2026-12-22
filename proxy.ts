import { NextRequest, NextResponse } from 'next/server';

const RESERVED_SUBDOMAINS = new Set([
  'www', 'app', 'api', 'admin', 'mail', 'ftp', 'builder', 'dashboard',
  'support', 'help', 'status', 'cdn', 'assets', 'static',
]);
const HTTPS_READY_CUSTOMER_HOSTS = new Set(['cedarco-general.mifitech.top']);

export function proxy(request: NextRequest) {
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
