import { NextRequest, NextResponse } from 'next/server';

const RESERVED_SUBDOMAINS = new Set([
  'www', 'app', 'api', 'admin', 'mail', 'ftp', 'builder', 'dashboard',
  'support', 'help', 'status', 'cdn', 'assets', 'static',
]);

export function proxy(request: NextRequest) {
  const hostname = request.headers.get('host')?.split(':')[0]?.toLowerCase();
  if (!hostname || !hostname.endsWith('.mifitech.top')) return NextResponse.next();

  const slug = hostname.slice(0, -'.mifitech.top'.length);
  // Only route a single-label customer subdomain; never capture reserved hosts.
  if (!slug || slug.includes('.') || RESERVED_SUBDOMAINS.has(slug)) return NextResponse.next();

  // Customer free domains serve the published site at the root URL.
  if (request.nextUrl.pathname !== '/') return NextResponse.next();
  const destination = request.nextUrl.clone();
  destination.pathname = '/s/' + encodeURIComponent(slug);
  return NextResponse.rewrite(destination);
}

export const config = {
  matcher: ['/'],
};
