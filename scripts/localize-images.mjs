// Path: scripts/localize-images.mjs
// Downloads every Unsplash photo the site references into public/media/stock and rewrites
// the references to the local copies, so the site no longer depends on images.unsplash.com.
// It also writes lib/stock-images.json so image links saved in the admin database are mapped
// to the same local files at runtime. Safe to run repeatedly; it never throws.
import { promises as fs } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE = (process.env.UNSPLASH_BASE || 'https://images.unsplash.com').replace(/\/$/, '');
const OUT_DIR = path.join(ROOT, 'public', 'media', 'stock');
const MANIFEST = path.join(ROOT, 'lib', 'stock-images.json');
const SCAN_DIRS = ['app', 'lib', 'components'];
const EXT = new Set(['.ts', '.tsx', '.css', '.js', '.mjs']);
const URL_RE = /https:\/\/images\.unsplash\.com\/(photo-[0-9A-Za-z_-]+)(\?[^'"`\s)]*)?/g;

async function* walk(dir) {
  let entries = [];
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (EXT.has(path.extname(entry.name))) yield full;
  }
}

async function download(id, width) {
  const file = path.join(OUT_DIR, id + '.jpg');
  try { if ((await fs.stat(file)).size > 1000) return true; } catch { /* not downloaded yet */ }
  const url = `${BASE}/${id}?fm=jpg&fit=crop&w=${width}&q=85`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!response.ok || !(response.headers.get('content-type') || '').startsWith('image/')) continue;
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 1000) continue;
      await fs.writeFile(file, bytes);
      return true;
    } catch { /* retry once */ }
  }
  return false;
}

export async function run({ dry = false } = {}) {
  const files = [];
  for (const dir of SCAN_DIRS) for await (const file of walk(path.join(ROOT, dir))) files.push(file);

  const widths = new Map();
  const sources = new Map();
  for (const file of files) {
    const text = await fs.readFile(file, 'utf8');
    const matches = [...text.matchAll(URL_RE)];
    if (!matches.length) continue;
    sources.set(file, text);
    for (const match of matches) {
      const w = Number(/[?&]w=(\d+)/.exec(match[2] || '')?.[1]) || 1100;
      widths.set(match[1], Math.max(widths.get(match[1]) || 0, w));
    }
  }

  let manifest = {};
  try { manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8')); } catch { /* first run */ }
  if (dry) { console.log(`[images] ${widths.size} Unsplash photos referenced in ${sources.size} files.`); return; }
  if (!widths.size) { console.log('[images] No Unsplash links left in the source.'); return; }

  await fs.mkdir(OUT_DIR, { recursive: true });
  const ids = [...widths.keys()];
  const ok = new Set();
  for (let i = 0; i < ids.length; i += 6) {
    await Promise.all(ids.slice(i, i + 6).map(async (id) => { if (await download(id, widths.get(id))) ok.add(id); }));
  }

  for (const id of ok) manifest[id] = '/media/stock/' + id + '.jpg';
  await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');

  let rewritten = 0;
  for (const [file, text] of sources) {
    const next = text.replace(URL_RE, (whole, id) => (ok.has(id) ? '/media/stock/' + id + '.jpg' : whole));
    if (next !== text) { await fs.writeFile(file, next); rewritten++; }
  }
  console.log(`[images] ${ok.size}/${ids.length} photos hosted locally, ${rewritten} files updated.${ok.size < ids.length ? ' Some downloads failed; those still use the original links.' : ''}`);
}

if (import.meta.url === 'file://' + process.argv[1]) {
  run({ dry: process.argv.includes('--dry') }).catch((error) => console.log('[images] skipped:', error instanceof Error ? error.message : error));
}
