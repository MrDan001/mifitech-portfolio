import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { SITE_URL } from './contact';

const base = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, '');
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function db<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!base || !key) throw new Error('Configure SUPABASE_URL and a server-only SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY).');
  const r = await fetch(`${base}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const body = await r.text();
  if (!r.ok) throw new Error(body || `Database error ${r.status}`);
  return (body ? JSON.parse(body) : null) as T;
}

const secret = () => process.env.ADMIN_SESSION_SECRET || '';
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('hex');
const SESSION_SECONDS = 604800;

async function getSetting<T>(settingKey: string): Promise<T | null> {
  const rows = await db<Array<{ value: T }>>('site_settings?key=eq.' + encodeURIComponent(settingKey) + '&select=value&limit=1');
  return rows[0]?.value ?? null;
}
async function putSetting(settingKey: string, value: unknown) {
  await db('site_settings?on_conflict=key', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: settingKey, value, updated_at: new Date().toISOString() }),
  });
}

// ---- Password: a hash saved from the admin Security tab wins; otherwise ADMIN_PASSWORD is used.
type StoredPassword = { salt: string; hash: string; changedAt: string };
const PASSWORD_KEY = 'admin_password';
const hashPassword = (password: string, salt: string) => scryptSync(password, salt, 64).toString('hex');

async function storedPassword(): Promise<StoredPassword | null> {
  try {
    const value = await getSetting<StoredPassword>(PASSWORD_KEY);
    return value && value.salt && value.hash ? value : null;
  } catch { return null; }
}

export async function verifyPassword(attempt: string) {
  const saved = await storedPassword();
  if (saved) {
    const a = Buffer.from(hashPassword(attempt, saved.salt), 'hex'), b = Buffer.from(saved.hash, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const p = process.env.ADMIN_PASSWORD || '';
  const a = Buffer.from(attempt), b = Buffer.from(p);
  return !!p && a.length === b.length && timingSafeEqual(a, b);
}

export async function passwordStatus() {
  const saved = await storedPassword();
  return { source: saved ? 'database' : 'environment', changedAt: saved?.changedAt || null };
}

export async function savePassword(next: string) {
  const salt = randomBytes(16).toString('hex');
  await putSetting(PASSWORD_KEY, { salt, hash: hashPassword(next, salt), changedAt: new Date().toISOString() });
}

// ---- Sessions: a cookie is "exp.signature"; it was issued at exp minus seven days.
export function sessionValue() {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return exp + '.' + sign(exp);
}

const SESSIONS_KEY = 'admin_sessions';
let validAfterCache = { at: 0, value: 0 };
async function sessionsValidAfter() {
  if (Date.now() - validAfterCache.at < 10_000) return validAfterCache.value;
  let value = 0;
  try { value = Number((await getSetting<{ validAfter?: number }>(SESSIONS_KEY))?.validAfter) || 0; } catch { value = 0; }
  validAfterCache = { at: Date.now(), value };
  return value;
}

/** Signs out every device. The caller should then set a fresh cookie with sessionValue(). */
export async function revokeAllSessions() {
  const validAfter = Math.floor(Date.now() / 1000);
  await putSetting(SESSIONS_KEY, { validAfter });
  validAfterCache = { at: Date.now(), value: validAfter };
}

export async function isAdmin() {
  if (!secret()) return false;
  const value = (await cookies()).get('mifi_admin')?.value || '';
  const [exp, sig] = value.split('.');
  if (!exp || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const a = Buffer.from(sig || ''), b = Buffer.from(sign(exp));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(exp) - SESSION_SECONDS >= await sessionsValidAfter();
}

// ---- Login attempts are counted in the database so the limit holds across servers.
const GUARD_KEY = 'login_guard';
const GUARD_MAX = 5;
const GUARD_WINDOW = 15 * 60_000;
const guardId = (ip: string) => createHash('sha256').update(ip + '|' + secret()).digest('hex').slice(0, 16);
type Guard = Record<string, number[]>;

async function readGuard(): Promise<Guard> {
  const now = Date.now();
  const raw = (await getSetting<Guard>(GUARD_KEY)) || {};
  const out: Guard = {};
  for (const [id, list] of Object.entries(raw)) {
    const fresh = Array.isArray(list) ? list.filter((t) => now - t < GUARD_WINDOW) : [];
    if (fresh.length) out[id] = fresh;
  }
  return out;
}

export async function loginBlocked(ip: string) {
  try { return (await readGuard())[guardId(ip)]?.length >= GUARD_MAX; } catch { return false; }
}
export async function loginFailed(ip: string) {
  try {
    const guard = await readGuard();
    const id = guardId(ip);
    guard[id] = [...(guard[id] || []), Date.now()];
    const ids = Object.keys(guard);
    if (ids.length > 200) for (const old of ids.slice(0, ids.length - 200)) delete guard[old];
    await putSetting(GUARD_KEY, guard);
  } catch { /* the in-memory limiter still applies */ }
}
export async function loginSucceeded(ip: string) {
  try {
    const guard = await readGuard();
    if (guard[guardId(ip)]) { delete guard[guardId(ip)]; await putSetting(GUARD_KEY, guard); }
  } catch { /* nothing to clear */ }
}

export const seoDefaults = {
  title: 'MifiTech | Web Design, E-commerce & Custom Software',
  description: 'MifiTech is a web development and digital solutions studio building professional websites, online stores and custom web applications for businesses worldwide.',
  keywords: ['web design', 'website development', 'ecommerce development', 'custom web applications', 'business software', 'digital solutions'],
  canonicalUrl: SITE_URL,
  ogTitle: 'MifiTech — Websites & Digital Products',
  ogDescription: 'Thoughtful websites and useful digital products, built around your business.',
};

export async function getSeo() {
  try {
    const rows = await db<Array<{ value: Record<string, unknown> }>>('site_settings?key=eq.seo&select=value&limit=1');
    const saved = rows[0]?.value || {};
    const savedCanonical = String(saved.canonicalUrl || '');
    return {
      ...seoDefaults,
      ...saved,
      // Replace the retired Vercel address if it is still stored in Supabase.
      canonicalUrl: (() => {
        if (!savedCanonical || savedCanonical.includes('mifitech-portfolio.vercel.app')) return SITE_URL;
        try {
          const parsed = new URL(savedCanonical);
          // The apex domain permanently redirects to www, so canonical metadata,
          // structured data and sitemap entries must use the final destination.
          if (parsed.hostname === 'mifitech.top' || parsed.hostname === 'www.mifitech.top') return SITE_URL;
        } catch {
          return SITE_URL;
        }
        return savedCanonical;
      })(),
    };
  } catch {
    return seoDefaults;
  }
}

export async function listPublicImages() {
  if (!base || !key) throw new Error('Configure the portfolio Supabase URL and server-only secret key first.');
  const response = await fetch(`${base}/storage/v1/object/list/mifitech-media`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefix: 'website', limit: 100, offset: 0, sortBy: { column: 'created_at', order: 'desc' } }),
    cache: 'no-store',
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || 'Could not list uploaded media.');
  const objects = body ? JSON.parse(body) as Array<{ name?: string; created_at?: string; updated_at?: string; metadata?: { mimetype?: string; size?: number } }> : [];
  return objects.filter((item) => item.name).map((item) => ({
    path: 'website/' + item.name,
    name: item.name,
    url: `${base}/storage/v1/object/public/mifitech-media/website/${encodeURIComponent(item.name || '')}`,
    created_at: item.created_at || item.updated_at || null,
    content_type: item.metadata?.mimetype || '',
    size: item.metadata?.size || 0,
  }));
}

export async function deletePublicImage(objectPath: string) {
  if (!base || !key) throw new Error('Configure the portfolio Supabase URL and server-only secret key first.');
  if (!/^website\/[A-Za-z0-9._-]+$/.test(objectPath)) throw new Error('Only files inside the website media folder can be deleted.');
  const response = await fetch(`${base}/storage/v1/object/mifitech-media/${objectPath.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'DELETE',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
    },
    cache: 'no-store',
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || 'Could not delete this media file.');
}

export async function uploadPublicImage(file: File): Promise<string> {
  if (!base || !key) throw new Error('Configure the portfolio Supabase URL and server-only secret key first.');
  const mimeToExtension: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/gif': 'gif',
  };
  const extension = mimeToExtension[file.type];
  if (!extension) throw new Error('Use a JPG, PNG, WebP, AVIF or GIF image.');
  if (file.size <= 0 || file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
  const objectPath = 'website/' + randomUUID() + '.' + extension;
  const response = await fetch(`${base}/storage/v1/object/mifitech-media/${objectPath}`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': file.type,
      'x-upsert': 'false',
    },
    body: await file.arrayBuffer(),
    cache: 'no-store',
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || 'Image upload failed.');
  return `${base}/storage/v1/object/public/mifitech-media/${objectPath}`;
}
