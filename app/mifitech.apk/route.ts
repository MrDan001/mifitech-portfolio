const APK_URL = 'https://expo.dev/artifacts/eas/cI3ZZg6woJ1RsP7-khCBZw-Xm9jfVgF5vet88PRSNhg.apk';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const range = request.headers.get('range');
  const ifRange = request.headers.get('if-range');

  const upstreamHeaders = new Headers();
  if (range) upstreamHeaders.set('range', range);
  if (ifRange) upstreamHeaders.set('if-range', ifRange);

  try {
    const upstream = await fetch(APK_URL, {
      method: 'GET',
      headers: upstreamHeaders,
      cache: 'no-store',
      redirect: 'follow',
    });

    if (!upstream.ok && upstream.status !== 206) {
      return new Response('The MifiTech APK is temporarily unavailable. Please try again shortly.', {
        status: upstream.status,
        headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const headers = new Headers({
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="mifitech.apk"',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, no-store, no-transform',
      'X-Content-Type-Options': 'nosniff',
    });

    for (const name of ['content-length', 'content-range', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch {
    return new Response('Unable to retrieve the MifiTech APK. Please try again shortly.', {
      status: 502,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}