// Path: lib/content-history.ts
// Keeps the last saved copies of the website content so a bad save can be undone.
import { db } from '@/lib/backend';

const PREFIX = 'content_version_';
const KEEP = 20;
const ID_RE = /^\d{8}T\d{9}Z$/;

type Version = { savedAt: string; note: string; content: unknown };

async function currentContent(): Promise<unknown | null> {
  const rows = await db<Array<{ value: unknown }>>('site_settings?key=eq.content&select=value&limit=1');
  return rows[0]?.value ?? null;
}

/** Copies the content that is live right now into history. Skips when nothing would change. */
export async function snapshotContent(note: string, incoming?: unknown): Promise<boolean> {
  const current = await currentContent();
  if (!current) return false;
  if (incoming !== undefined && JSON.stringify(current) === JSON.stringify(incoming)) return false;
  const now = new Date();
  const id = now.toISOString().replace(/[-:.]/g, '');
  await db('site_settings?on_conflict=key', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: PREFIX + id, value: { savedAt: now.toISOString(), note, content: current } satisfies Version, updated_at: now.toISOString() }),
  });
  const rows = await db<Array<{ key: string }>>('site_settings?key=like.' + PREFIX + '*&select=key&order=key.desc&limit=200');
  const extra = rows.slice(KEEP).map((row) => row.key);
  if (extra.length) await db('site_settings?key=in.(' + extra.join(',') + ')', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  return true;
}

export async function listVersions() {
  const rows = await db<Array<{ key: string; savedAt: string | null; note: string | null }>>(
    'site_settings?key=like.' + PREFIX + '*&select=key,savedAt:value->>savedAt,note:value->>note&order=key.desc&limit=' + KEEP,
  );
  return rows.map((row) => ({ id: row.key.slice(PREFIX.length), savedAt: row.savedAt, note: row.note || '' }));
}

export async function getVersion(id: string): Promise<Version | null> {
  if (!ID_RE.test(id)) return null;
  const rows = await db<Array<{ value: Version }>>('site_settings?key=eq.' + PREFIX + id + '&select=value&limit=1');
  return rows[0]?.value ?? null;
}
