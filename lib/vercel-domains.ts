// Adds, checks and removes custom domains on this site's Vercel project. Server-only.
const TOKEN = () => (process.env.VERCEL_API_TOKEN || '').trim();
const PROJECT = () => (process.env.VERCEL_PROJECT_ID || 'prj_V6bEsoiu6gJMODBAtGPrjBgpkyZ4').trim();
const TEAM = () => (process.env.VERCEL_TEAM_ID || 'team_pYORyHxJfRHVFn8DGBtc3XGJ').trim();
export const domainsConfigured = () => !!TOKEN();

async function api(path: string, init: RequestInit = {}) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch('https://api.vercel.com' + path + sep + 'teamId=' + encodeURIComponent(TEAM()), {
    ...init, cache: 'no-store', headers: { Authorization: 'Bearer ' + TOKEN(), 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export type VerificationRecord = { type: string; domain: string; value: string };

export async function addDomain(hostname: string): Promise<{ ok: boolean; code?: 'in_use' | 'invalid' | 'failed'; verified?: boolean; verification?: VerificationRecord[] }> {
  const r = await api('/v10/projects/' + PROJECT() + '/domains', { method: 'POST', body: JSON.stringify({ name: hostname }) });
  if (r.ok) return { ok: true, verified: !!r.data.verified, verification: r.data.verification || [] };
  const code = r.data?.error?.code;
  if (r.status === 409 || code === 'domain_already_in_use' || code === 'domain_taken') return { ok: false, code: 'in_use' };
  if (r.status === 400) return { ok: false, code: 'invalid' };
  return { ok: false, code: 'failed' };
}

/** Where things stand at Vercel: is the domain owned, and do its DNS records point here? */
export async function domainStatus(hostname: string): Promise<{ verified: boolean; misconfigured: boolean; verification: VerificationRecord[] } | null> {
  const enc = encodeURIComponent(hostname);
  let pd = await api('/v9/projects/' + PROJECT() + '/domains/' + enc);
  if (!pd.ok) return null;
  if (!pd.data.verified) {
    await api('/v9/projects/' + PROJECT() + '/domains/' + enc + '/verify', { method: 'POST' });
    const again = await api('/v9/projects/' + PROJECT() + '/domains/' + enc);
    if (again.ok) pd = again;
  }
  const cfg = await api('/v6/domains/' + enc + '/config');
  return { verified: !!pd.data.verified, misconfigured: cfg.ok ? !!cfg.data.misconfigured : true, verification: pd.data.verification || [] };
}

export async function removeDomain(hostname: string): Promise<boolean> {
  const r = await api('/v9/projects/' + PROJECT() + '/domains/' + encodeURIComponent(hostname), { method: 'DELETE' });
  return r.ok || r.status === 404;
}

// ---- helpers that need no network ----
const MULTI_PART_TLDS = new Set(['com.ng', 'org.ng', 'net.ng', 'edu.ng', 'gov.ng', 'sch.ng', 'co.za', 'co.uk', 'org.uk', 'com.gh', 'co.ke', 'com.au']);

/** Returns a clean lower-case hostname, or null if it is not a normal public domain we should accept. */
export function cleanHostname(input: string): string | null {
  let h = String(input || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.$/, '');
  if (!h || h.length > 253 || h.includes(':') || h.includes('@')) return null;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(h)) return null;
  if (h === 'mifitech.top' || h.endsWith('.mifitech.top') || h.endsWith('.vercel.app') || h.endsWith('.vercel.com') || h.endsWith('.localhost') || h.endsWith('.local')) return null;
  return h;
}

function registrable(hostname: string): string {
  const labels = hostname.split('.');
  const take = MULTI_PART_TLDS.has(labels.slice(-2).join('.')) ? 3 : 2;
  return labels.slice(-take).join('.');
}
export function isApex(hostname: string): boolean { return registrable(hostname) === hostname; }

/** The DNS records an owner has to add at their registrar. */
export function dnsRecords(hostname: string, verification: VerificationRecord[] = []) {
  const root = registrable(hostname);
  const records: { type: string; name: string; value: string; note?: string }[] = [];
  if (hostname === root) records.push({ type: 'A', name: '@', value: '76.76.21.21' });
  else records.push({ type: 'CNAME', name: hostname.slice(0, -(root.length + 1)), value: 'cname.vercel-dns.com' });
  for (const v of verification) {
    if (v.type !== 'TXT') continue;
    records.push({ type: 'TXT', name: v.domain === root ? '@' : v.domain.endsWith('.' + root) ? v.domain.slice(0, -(root.length + 1)) : v.domain, value: v.value, note: 'Proves the domain is yours' });
  }
  return records;
}
