import type { CSSProperties } from 'react';
import { FONTS } from '@/app/builder/new/wizard-config';

export async function getPublished(slug: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return null;
  const response = await fetch(base + '/rest/v1/builder_sites?select=id,name,slug,industry,theme,settings,published_version_id,status&slug=eq.' + encodeURIComponent(slug) + '&status=eq.published', { headers: { apikey: key }, cache: 'no-store' });
  if (!response.ok) return null;
  const sites = await response.json();
  if (!sites?.length) return null;
  const site = sites[0];
  const versionResponse = await fetch(base + '/rest/v1/builder_site_versions?select=snapshot&id=eq.' + encodeURIComponent(site.published_version_id), { headers: { apikey: key }, cache: 'no-store' });
  if (!versionResponse.ok) return null;
  const versions = await versionResponse.json();
  if (!versions?.length) return null;
  // Paid owners do not show the MifiTech badge.
  let paid = false;
  try {
    const r = await fetch(base + '/rest/v1/rpc/builder_site_is_paid', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_site_id: site.id }), cache: 'no-store' });
    if (r.ok) paid = (await r.json()) === true;
  } catch { /* show the badge if unsure */ }
  return { site, snapshot: versions[0].snapshot, paid };
}

const HEX = /^#[0-9a-fA-F]{6}$/;
export function themeVars(settings: any): CSSProperties | undefined {
  const t = { ...(settings?.theme || {}), ...(settings?.design || {}) };
  if (!Object.keys(t).length) return undefined;
  const hex = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback);
  const font = FONTS.find((f) => f.id === t.fontId) || FONTS[0];
  const width = ['960px','1120px','1320px'].includes(t.width) ? t.width : '1120px';
  const radius = ['0px','8px','14px','24px'].includes(t.radius) ? t.radius : '14px';
  return {
    '--bg': hex(t.background, '#faf9f4'),
    '--ink': hex(t.ink, '#20251e'),
    '--pr': hex(t.primary, '#20251e'),
    '--ac': hex(t.accent, '#819568'),
    '--hf': font.stack,
    '--site-width': width,
    '--card-radius': radius,
  } as CSSProperties;
}
