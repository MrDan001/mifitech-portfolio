import { NextResponse } from 'next/server';
import { builderToken, builderUser, builderRest, authConfig } from '@/lib/builder-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BUCKET = process.env.BUILDER_MEDIA_BUCKET || 'website-media';
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']);

async function ownedSite(siteId: string, token: string, userId: string) {
  const response = await builderRest('builder_sites?select=id&owner_id=eq.' + encodeURIComponent(userId) + '&id=eq.' + encodeURIComponent(siteId), token);
  const rows = await response.json().catch(() => []);
  return response.ok && Array.isArray(rows) && rows.length > 0;
}

function publicUrl(path: string) {
  const { url } = authConfig();
  const encoded = path.split('/').map(encodeURIComponent).join('/');
  return url + '/storage/v1/object/public/' + encodeURIComponent(BUCKET) + '/' + encoded;
}

function storageHeaders(token: string) {
  const { key } = authConfig();
  return { apikey: key, Authorization: 'Bearer ' + token };
}

export async function GET(_request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  if (!await ownedSite(siteId, token, user.id)) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const { url } = authConfig();
  const prefix = user.id + '/' + siteId;
  const response = await fetch(url + '/storage/v1/object/list/' + encodeURIComponent(BUCKET), {
    method: 'POST',
    headers: { ...storageHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 100, offset: 0, sortBy: { column: 'created_at', order: 'desc' } }),
    cache: 'no-store'
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json({ error: data.message || 'Media storage is not configured. Follow docs/WEBSITE_MEDIA_STORAGE_SETUP.md.' }, { status: response.status });
  const items = Array.isArray(data) ? data.filter((item: any) => item && item.name && item.id).map((item: any) => {
    const path = prefix + '/' + item.name;
    return { name: item.name, path, url: publicUrl(path), createdAt: item.created_at || null, size: item.metadata?.size || null, contentType: item.metadata?.mimetype || null };
  }) : [];
  return NextResponse.json({ items, bucket: BUCKET });
}

export async function POST(request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  if (!await ownedSite(siteId, token, user.id)) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: 'Use a JPG, PNG, WebP, GIF, AVIF or SVG image.' }, { status: 415 });
  if (file.size < 1 || file.size > MAX_BYTES) return NextResponse.json({ error: 'Images must be smaller than 10 MB.' }, { status: 413 });

  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg' } as Record<string, string>)[file.type];
  const path = user.id + '/' + siteId + '/' + crypto.randomUUID() + '.' + ext;
  const { url } = authConfig();
  const response = await fetch(url + '/storage/v1/object/' + encodeURIComponent(BUCKET) + '/' + path.split('/').map(encodeURIComponent).join('/'), {
    method: 'POST',
    headers: { ...storageHeaders(token), 'Content-Type': file.type, 'Cache-Control': '3600', 'x-upsert': 'false' },
    body: await file.arrayBuffer(),
    cache: 'no-store'
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const hint = response.status === 404 || response.status === 400
      ? ' Check that the website-media bucket and its policies are configured using docs/WEBSITE_MEDIA_STORAGE_SETUP.md.'
      : '';
    return NextResponse.json({ error: (data.message || 'Upload failed.') + hint }, { status: response.status });
  }
  return NextResponse.json({ item: { name: path.split('/').pop(), path, url: publicUrl(path), createdAt: new Date().toISOString(), size: file.size, contentType: file.type } }, { status: 201 });
}

export async function DELETE(request: Request, context: { params: Promise<{ siteId: string }> }) {
  const token = await builderToken();
  if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const user = await builderUser(token);
  if (!user?.id) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const { siteId } = await context.params;
  if (!await ownedSite(siteId, token, user.id)) return NextResponse.json({ error: 'Website not found.' }, { status: 404 });
  const body = await request.json().catch(() => null);
  const path = typeof body?.path === 'string' ? body.path : '';
  const prefix = user.id + '/' + siteId + '/';
  if (!path.startsWith(prefix) || path.split('/').length !== 3 || path.includes('..')) return NextResponse.json({ error: 'Invalid media item.' }, { status: 400 });
  const { url } = authConfig();
  const response = await fetch(url + '/storage/v1/object/' + encodeURIComponent(BUCKET), {
    method: 'DELETE',
    headers: { ...storageHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: [path] }),
    cache: 'no-store'
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json({ error: data.message || 'Could not delete this image.' }, { status: response.status });
  return NextResponse.json({ ok: true });
}
