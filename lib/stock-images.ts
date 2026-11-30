// Path: lib/stock-images.ts
// Maps Unsplash photo links (for example ones saved in the admin database) to the copies
// hosted on this site. Links without a local copy are left unchanged.
import manifest from './stock-images.json';

const hosted = manifest as Record<string, string>;
const URL_RE = /https:\/\/images\.unsplash\.com\/(photo-[0-9A-Za-z_-]+)(\?[^'"`\s)]*)?/g;

export function localizeImages<T>(value: T): T {
  if (typeof value === 'string') return value.replace(URL_RE, (whole, id: string) => hosted[id] || whole) as unknown as T;
  if (Array.isArray(value)) return value.map((item) => localizeImages(item)) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) out[key] = localizeImages(item);
    return out as T;
  }
  return value;
}
