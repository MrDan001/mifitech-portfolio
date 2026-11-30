// Path: app/api/admin/[...action]/route.ts
import { NextResponse } from 'next/server';
import { randomBytes, randomUUID } from 'node:crypto';
import { db, deletePublicImage, isAdmin, listPublicImages, loginBlocked, loginFailed, loginSucceeded, passwordStatus, revokeAllSessions, savePassword, sessionValue, seoDefaults, uploadPublicImage, verifyPassword } from '@/lib/backend';
import { getVersion, listVersions, snapshotContent } from '@/lib/content-history';
import { defaultSiteContent, getSiteContent, type SiteContent } from '@/lib/site-content';
import { clear, clientIp, isLimited, record } from '@/lib/rate-limit';
import { draftToHtml } from '@/lib/outreach-email';
import { proposalEmail } from '@/lib/proposal-email';
import { alreadyEmailedViaResend, isDoNotEmail, normalizeEmail, reserveSendSlot } from '@/lib/hunt-guard';
import { getTestimonials, saveTestimonials } from '@/lib/testimonials';

type Ctx = { params: Promise<{ action: string[] }> };
const leadStatuses = ['new', 'interested', 'consultation', 'proposal_sent', 'awaiting_payment', 'converted', 'lost'];
const proposalStatuses = ['draft', 'sent', 'accepted', 'declined', 'awaiting_payment', 'paid', 'in_progress', 'completed'];

// Accepted or paid proposals are the client's agreed terms: they cannot be edited, and only
// draft, sent or declined ones can be deleted.
const PROPOSAL_EDIT_LOCKED = ['accepted', 'awaiting_payment', 'paid', 'in_progress', 'completed'];
const PROPOSAL_DELETABLE = ['draft', 'sent', 'declined'];

function cleanProposalFields(input: Record<string, unknown>): { error: string } | { fields: Record<string, unknown> } {
  const out: Record<string, unknown> = {};
  for (const [key, max, required] of [['client_name', 120, true], ['business_name', 160, true], ['scope', 8000, true], ['timeline', 120, true], ['payment_terms', 500, false], ['payment_instructions', 3000, false]] as const) {
    const value = String(input[key] ?? '').trim();
    if (required && !value) return { error: 'Fill in every proposal field.' };
    if (value.length > max) return { error: 'One of the proposal fields is too long.' };
    out[key] = value;
  }
  const email = String(input.client_email ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: 'Enter a valid client email address.' };
  out.client_email = email;
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) return { error: 'Enter a valid amount.' };
  out.amount = amount;
  const currency = String(input.currency || 'NGN');
  if (!['NGN', 'USD', 'GBP', 'EUR'].includes(currency)) return { error: 'Choose NGN, USD, GBP or EUR.' };
  out.currency = currency;
  return { fields: out };
}

const HUNT_PREFIX = 'hunt_prospect_';
const HUNT_GONE_PREFIX = 'hunt_gone_'; // marks a deleted prospect's listing so searches never bring it back
const LEAD_NOTE_PREFIX = 'lead_note_'; // private notes and follow-up date for one enquiry
const ID_RE = /^[0-9a-f-]{36}$/i;
const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};
type HuntRow = { key: string; value: Record<string, any> };
async function huntRows(): Promise<HuntRow[]> {
  const rows = await db<HuntRow[]>('site_settings?key=like.' + HUNT_PREFIX + '*&select=key,value&limit=1000');
  return rows.filter((row) => row.key.startsWith(HUNT_PREFIX));
}
async function saveHuntRow(id: string, value: Record<string, any>) {
  await db('site_settings?on_conflict=key', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: HUNT_PREFIX + id, value, updated_at: new Date().toISOString() }),
  });
}
async function saveHuntGone(placeId: string) {
  await db('site_settings?on_conflict=key', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: HUNT_GONE_PREFIX + placeId, value: { removedAt: new Date().toISOString() }, updated_at: new Date().toISOString() }),
  });
}
async function findPublicEmail(name: string, address: string) {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;
  if (!apiKey || !cx) return { email: '', emailSourceUrl: '' };
  const params = new URLSearchParams({ key: apiKey, cx, q: '"' + name + '" "' + address + '" email contact', num: '5' });
  const response = await fetch('https://www.googleapis.com/customsearch/v1?' + params.toString(), { cache: 'no-store' });
  if (!response.ok) return { email: '', emailSourceUrl: '' };
  const data = await response.json().catch(() => ({}));
  for (const item of data.items || []) {
    const text = [item.title, item.snippet, ...(item.pagemap?.metatags || []).map((tag: any) => Object.values(tag).join(' '))].join(' ');
    const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (match && !/example\.(com|org)|wixsite\.com/i.test(match[0])) return { email: match[0], emailSourceUrl: String(item.link || '') };
  }
  return { email: '', emailSourceUrl: '' };
}

function huntDraft(name: string, industry: string, city: string, country: string) {
  const subject = 'Quick note for ' + name;
  const place = city ? ' in ' + city : (country ? ' in ' + country : '');
  const draft = [
    'Hi,',
    '',
    'I came across ' + name + ' while looking at ' + industry.toLowerCase() + ' businesses' + place + '. I did not see a website linked on your public listing, so I wanted to ask: do customers mostly find and contact you through WhatsApp and calls?',
    '',
    'I build simple websites for businesses like yours, and I have a few ideas that could help people find you and get in touch more easily. Happy to share them if useful.',
    '',
    'Daniel',
    'MifiTech',
    '',
    'Visit MifiTech Website: https://mifitech.top',
    'Chat with Us on WhatsApp: https://wa.me/2349067859200',
    '',
    "If this isn't relevant, just tell me and I won't follow up."
  ].join('\n');
  return { subject, draft };
}


function safeUrl(value: unknown, allowRelative = false) {
  const url = String(value || '').trim();
  if (!url) return true;
  if (allowRelative && (url.startsWith('#') || (url.startsWith('/') && !url.startsWith('//')))) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function POST(req: Request, ctx: Ctx) {
  const { action } = await ctx.params;
  const route = action.join('/');

  if (route === 'login') {
    const body = await req.json().catch(() => ({}));
    if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
      return NextResponse.json({ error: 'Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.' }, { status: 503 });
    }
    const attemptKey = 'login:' + clientIp(req);
    const ip = clientIp(req);
    if (isLimited(attemptKey, 5, 15 * 60_000) || await loginBlocked(ip)) {
      return NextResponse.json({ error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' }, { status: 429 });
    }
    if (!await verifyPassword(String(body.password || ''))) {
      record(attemptKey, 15 * 60_000);
      await loginFailed(ip);
      await new Promise((resolve) => setTimeout(resolve, 700));
      return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
    }
    clear(attemptKey);
    await loginSucceeded(ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set('mifi_admin', sessionValue(), {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/', maxAge: 604800,
    });
    return res;
  }

  if (route === 'logout') {
    const res = NextResponse.json({ ok: true });
    res.cookies.set('mifi_admin', '', { httpOnly: true, path: '/', maxAge: 0 });
    return res;
  }

  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });

  if (route === 'upload') {
    try {
      const form = await req.formData();
      const file = form.get('file');
      if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image file to upload.' }, { status: 400 });
      const url = await uploadPublicImage(file);
      return NextResponse.json({ ok: true, url });
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : 'Image upload failed.' }, { status: 400 });
    }
  }

  const body = await req.json().catch(() => ({}));

  try {
    if (route === 'hunt/search') {
      const country = String(body.country || '').trim().slice(0, 100);
      const region = String(body.region || '').trim().slice(0, 100);
      const city = String(body.city || '').trim().slice(0, 100);
      const industry = String(body.industry || '').trim().slice(0, 100);
      if (!industry) return NextResponse.json({ error: 'Choose a business category.' }, { status: 400 });
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      if (!apiKey) return NextResponse.json({ error: 'HUNT needs a Google Places API key. Add GOOGLE_PLACES_API_KEY to the MifiTech Vercel project environment variables, enable Places API (New), then redeploy.' }, { status: 503 });
      const query = industry + ' businesses' + (city ? ' in ' + city : '') + (region ? ', ' + region : '') + (country ? ', ' + country : '');
      const fieldMask = 'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.types,places.websiteUri,places.googleMapsUri,places.businessStatus,places.rating,places.editorialSummary,nextPageToken';
      const allPlaces: any[] = [];
      let pageToken = '';
      for (let page = 0; page < 3 && allPlaces.length < 60; page++) {
        const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': fieldMask },
          body: JSON.stringify({ textQuery: query, pageSize: 20, ...(pageToken ? { pageToken } : {}) }),
          cache: 'no-store',
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) return NextResponse.json({ error: result.error?.message || 'Google Places could not complete this search. Check API billing and Places API access.' }, { status: 502 });
        allPlaces.push(...(result.places || []));
        pageToken = result.nextPageToken || '';
        if (!pageToken) break;
      }
      const existing = await huntRows();
      const known = new Set(existing.map((row) => String(row.value.googlePlaceId || '')));
      const gone = await db<Array<{ key: string }>>('site_settings?key=like.' + HUNT_GONE_PREFIX + '*&select=key&limit=5000');
      for (const row of gone) known.add(row.key.slice(HUNT_GONE_PREFIX.length));
      const places = allPlaces.filter((place: any) => place.id && !place.websiteUri && place.businessStatus !== 'CLOSED_PERMANENTLY' && !known.has(place.id)).slice(0, 15);
      if (!places.length) return NextResponse.json({ prospects: [], message: 'No new listings without a website link were found for this search. Try another city or category.' });
      const batchId = randomUUID();
      const prospects: any[] = [];
      for (let index = 0; index < places.length; index += 4) {
        const group = await Promise.all(places.slice(index, index + 4).map(async (place: any) => {
        const name = String(place.displayName?.text || 'Business').slice(0, 180);
        const address = String(place.formattedAddress || '').slice(0, 400);
        const description = String(place.editorialSummary?.text || (place.types || []).slice(0, 5).map((x: string) => x.replace(/_/g, ' ')).join(', ') || 'Public business listing').slice(0, 600);
        const phone = String(place.internationalPhoneNumber || place.nationalPhoneNumber || '').slice(0, 60);
        const actualCountry = country || address.split(',').map((x: string) => x.trim()).filter(Boolean).slice(-1)[0] || 'Unspecified';
        const draft = huntDraft(name, industry, city, actualCountry);
        const contact = await findPublicEmail(name, address);
        return { id: String(place.id), googlePlaceId: String(place.id), batchId, name, address, country: actualCountry, region, city, industry, phone, email: contact.email, emailSourceUrl: contact.emailSourceUrl, description, mapsUrl: String(place.googleMapsUri || ''), websiteStatus: 'not_found', subject: draft.subject, draft: draft.draft, status: 'new', createdAt: new Date().toISOString(), rating: place.rating || null };
        }));
        prospects.push(...group);
      }
      for (const prospect of prospects) await saveHuntRow(prospect.id, prospect);
      await db('site_settings?on_conflict=key', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ key: 'hunt_batch_' + batchId, value: { id: batchId, country, region, city, industry, count: prospects.length, createdAt: new Date().toISOString() }, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ batchId, prospects });
    }

    if (route === 'hunt/send') {
      const id = String(body.id || '').trim();
      const email = String(body.email || '').trim();
      const subject = String(body.subject || '').trim().slice(0, 180);
      const draft = String(body.draft || '').trim().slice(0, 12000);
      if (!id || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !draft) return NextResponse.json({ error: 'Add a valid business email, subject and message before sending.' }, { status: 400 });
      const rows = await db<Array<{ value: Record<string, any> }>>('site_settings?key=eq.' + encodeURIComponent(HUNT_PREFIX + id) + '&select=value&limit=1');
      const prospect = rows[0]?.value;
      if (!prospect) return NextResponse.json({ error: 'This prospect is no longer in HUNT history.' }, { status: 404 });
      if (prospect.status === 'sent') return NextResponse.json({ error: 'An email has already been sent to this prospect.' }, { status: 409 });
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) return NextResponse.json({ error: 'RESEND_API_KEY is not configured on the MifiTech Vercel project.' }, { status: 503 });
      const wanted = normalizeEmail(email);
      if (isDoNotEmail(email)) return NextResponse.json({ error: 'This address was already contacted or bounced before. HUNT will not email it again.' }, { status: 409 });
      const earlier = (await huntRows()).find((row) => row.key !== HUNT_PREFIX + id && row.value?.status === 'sent' && normalizeEmail(String(row.value?.email || '')) === wanted);
      if (earlier) return NextResponse.json({ error: 'This address was already emailed through HUNT (' + String(earlier.value?.name || 'another prospect') + ').' }, { status: 409 });
      if (await alreadyEmailedViaResend(apiKey, email)) return NextResponse.json({ error: 'Resend already shows an email to this address. HUNT will not send a second one.' }, { status: 409 });
      const sendLimitKey = 'hunt-send:' + clientIp(req);
      if (isLimited(sendLimitKey, 20, 60 * 60_000)) return NextResponse.json({ error: 'HUNT has reached its hourly sending limit. Please try again later.' }, { status: 429 });
      const dailyLimit = Math.max(1, Number(process.env.HUNT_DAILY_LIMIT) || 15);
      const slot = await reserveSendSlot(dailyLimit);
      if ('error' in slot) return NextResponse.json({ error: slot.error }, { status: slot.status });
      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey, 'Idempotency-Key': 'hunt-send-' + id },
        body: JSON.stringify({ from: process.env.HUNT_EMAIL_FROM || 'Daniel from MifiTech <hello@mifitech.top>', to: [email], bcc: [process.env.HUNT_BCC || 'officialsafebase@gmail.com'], reply_to: process.env.CONTACT_REPLY_TO || 'officialsafebase@gmail.com', subject, text: draft, html: draftToHtml(draft), scheduled_at: slot.at.toISOString() }),
        cache: 'no-store',
      });
      const mailResult = await mail.json().catch(() => ({}));
      if (!mail.ok) return NextResponse.json({ error: mailResult.message || mailResult.error?.message || 'Resend rejected this email.' }, { status: 502 });
      record(sendLimitKey, 60 * 60_000);
      await saveHuntRow(id, { ...prospect, email, subject, draft, status: 'sent', sentAt: new Date().toISOString(), scheduledFor: slot.at.toISOString(), resendId: mailResult.id || null });
      return NextResponse.json({ ok: true, resendId: mailResult.id || null, scheduledFor: slot.at.toISOString() });
    }

    if (route === 'password') {
      const current = String(body.current || '');
      const next = String(body.next || '');
      if (!await verifyPassword(current)) return NextResponse.json({ error: 'The current password is not correct.' }, { status: 403 });
      if (next.length < 12) return NextResponse.json({ error: 'Use at least 12 characters for the new password.' }, { status: 400 });
      if (next.length > 200) return NextResponse.json({ error: 'The new password is too long.' }, { status: 400 });
      if (next === current) return NextResponse.json({ error: 'Choose a password that is different from the current one.' }, { status: 400 });
      await savePassword(next);
      await revokeAllSessions();
      const res = NextResponse.json({ ok: true });
      res.cookies.set('mifi_admin', sessionValue(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 604800 });
      return res;
    }

    if (route === 'sessions/revoke') {
      await revokeAllSessions();
      const res = NextResponse.json({ ok: true });
      res.cookies.set('mifi_admin', sessionValue(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 604800 });
      return res;
    }

    if (route === 'content/restore') {
      const version = await getVersion(String(body.id || ''));
      if (!version || !version.content || typeof version.content !== 'object') return NextResponse.json({ error: 'That saved version could not be found.' }, { status: 404 });
      await snapshotContent('Before restoring a previous version');
      await db('site_settings?on_conflict=key', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ key: 'content', value: version.content, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true, content: await getSiteContent() });
    }

    if (route === 'proposals/send') {
      const id = String(body.id || '');
      if (!id) return NextResponse.json({ error: 'Choose a proposal to send.' }, { status: 400 });
      const apiKey = (process.env.RESEND_API_KEY || '').trim();
      if (!apiKey) return NextResponse.json({ error: 'Email sending is not set up: add RESEND_API_KEY to the Vercel project. You can still use "Open in my email".' }, { status: 503 });
      const limitKey = 'proposal-send:' + clientIp(req);
      if (isLimited(limitKey, 30, 60 * 60_000)) return NextResponse.json({ error: 'Too many proposal emails this hour. Please try again later.' }, { status: 429 });
      const rows = await db<Array<{ id: string; token: string; status: string; client_name: string; client_email: string; business_name: string }>>('proposals?id=eq.' + encodeURIComponent(id) + '&select=id,token,status,client_name,client_email,business_name&limit=1');
      const proposal = rows[0];
      if (!proposal) return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 });
      const mail = proposalEmail(proposal);
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
        body: JSON.stringify({ from: (process.env.EMAIL_FROM || process.env.ALERT_EMAIL_FROM || 'MifiTech <hello@mifitech.top>').trim(), to: [proposal.client_email], bcc: [mail.bcc], reply_to: mail.replyTo, subject: mail.subject, text: mail.text, html: mail.html }),
        cache: 'no-store',
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) return NextResponse.json({ error: result.message || result.error?.message || 'The email service rejected this message.' }, { status: 502 });
      record(limitKey, 60 * 60_000);
      let status = proposal.status;
      if (status === 'draft') {
        status = 'sent';
        await db('proposals?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status, updated_at: new Date().toISOString() }) });
      }
      return NextResponse.json({ ok: true, to: proposal.client_email, status });
    }

    if (route === 'proposals') {
      if (!body.client_name || !body.client_email || !body.business_name || !body.scope || !body.timeline || Number(body.amount) <= 0) {
        return NextResponse.json({ error: 'Complete all proposal fields and enter a valid amount.' }, { status: 400 });
      }
      const token = randomBytes(32).toString('hex');
      await db('proposals', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          token, client_name: body.client_name, client_email: body.client_email,
          business_name: body.business_name, scope: body.scope, timeline: body.timeline,
          amount: Number(body.amount), currency: body.currency || 'NGN',
          payment_terms: body.payment_terms || '60% commencement; 40% before launch.',
          payment_instructions: body.payment_instructions || '', status: 'sent',
        }),
      });
      return NextResponse.json({ ok: true, token });
    }

    if (route === 'seo') {
      const value = {
        title: String(body.title || '').slice(0, 100),
        description: String(body.description || '').slice(0, 300),
        keywords: Array.isArray(body.keywords) ? body.keywords.slice(0, 30) : [],
        canonicalUrl: String(body.canonicalUrl || ''),
        ogTitle: String(body.ogTitle || body.title || ''),
        ogDescription: String(body.ogDescription || body.description || ''),
      };
      if (!value.title || !value.description || !value.canonicalUrl.startsWith('https://')) {
        return NextResponse.json({ error: 'Enter a title, description and HTTPS canonical URL.' }, { status: 400 });
      }
      await db('site_settings?on_conflict=key', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ key: 'seo', value, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true });
    }

    if (route === 'content') {
      const raw = body.content;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return NextResponse.json({ error: 'Website content must be a valid content object.' }, { status: 400 });
      }
      const serialized = JSON.stringify(raw);
      if (serialized.length > 180000) {
        return NextResponse.json({ error: 'The content is too large. Reduce the amount of text or the number of items.' }, { status: 413 });
      }

      const content = { ...defaultSiteContent, ...raw } as SiteContent;
      if (!Array.isArray(content.navigation) || !Array.isArray(content.services) || !Array.isArray(content.demos) || !Array.isArray(content.projects) || !Array.isArray(content.stages) || !Array.isArray(content.trustPoints) || !Array.isArray(content.faqs) || !Array.isArray(content.testimonials) || !Array.isArray(content.guideSections)) {
        return NextResponse.json({ error: 'One of the website content lists is invalid.' }, { status: 400 });
      }
      const invalidProject = content.projects.find((item) =>
        !safeUrl(item.websiteUrl) ||
        !safeUrl(item.repoUrl) ||
        !safeUrl(item.flyer, true) ||
        !safeUrl(item.caseStudy?.flyer, true) ||
        (item.caseStudy?.gallery || []).some((url) => !safeUrl(url, true))
      );
      if (invalidProject) {
        return NextResponse.json({ error: 'Project website and repository links must use http:// or https://. Flyer and gallery images can use a local path (for example /flyers/image.svg) or a full http(s) URL.' }, { status: 400 });
      }
      const whatsappUrl = content.sections?.contact?.whatsappUrl || '';
      if (whatsappUrl && !/^https:\/\/wa\.me\/\d+$/.test(whatsappUrl)) {
        return NextResponse.json({ error: 'WhatsApp must be a wa.me link with the international phone number.' }, { status: 400 });
      }
      if (content.navigation.some((item) => !safeUrl(item.href, true))) {
        return NextResponse.json({ error: 'Navigation links must be a local path, section anchor or http(s) URL.' }, { status: 400 });
      }
      if (content.demos.some((item) => item.href && !safeUrl(item.href, true))) {
        return NextResponse.json({ error: 'Demo links must be a local path, section anchor or http(s) URL.' }, { status: 400 });
      }
      let versioned = false;
      try { versioned = await snapshotContent('Before saving changes', content); } catch { /* history is a bonus; never block a save */ }
      await db('site_settings?on_conflict=key', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ key: 'content', value: content, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true, versioned });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Database request failed.' }, { status: 503 });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
}

export async function GET(_req: Request, ctx: Ctx) {
  const { action } = await ctx.params;
  const route = action.join('/');
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });

  try {
    if (route === 'hunt/prospects') {
      const rows = await huntRows();
      const prospects = rows.map((row) => row.value).sort((a,b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      return NextResponse.json({ prospects });
    }
    if (route === 'testimonials') return NextResponse.json({ testimonials: await getTestimonials() });
    if (route === 'leads') {
      const leads = await db<Array<Record<string, any>>>('leads?select=*&order=created_at.desc');
      const notes: Record<string, { notes?: string; followUp?: string }> = {};
      try {
        const rows = await db<Array<{ key: string; value: { notes?: string; followUp?: string } }>>('site_settings?key=like.' + LEAD_NOTE_PREFIX + '*&select=key,value&limit=5000');
        for (const row of rows) notes[row.key.slice(LEAD_NOTE_PREFIX.length)] = row.value || {};
      } catch { /* enquiries still load without their notes */ }
      return NextResponse.json({ leads: leads.map((lead) => ({ ...lead, notes: notes[lead.id]?.notes || '', follow_up: notes[lead.id]?.followUp || '' })) });
    }
    if (route === 'proposals') return NextResponse.json({ proposals: await db('proposals?select=*&order=created_at.desc') });
    if (route === 'seo') {
      const rows = await db<Array<{ value: object }>>('site_settings?key=eq.seo&select=value&limit=1');
      return NextResponse.json({ settings: { ...seoDefaults, ...(rows[0]?.value || {}) } });
    }
    if (route === 'content') return NextResponse.json({ content: await getSiteContent() });
    if (route === 'content/versions') return NextResponse.json({ versions: await listVersions() });
    if (route === 'security') return NextResponse.json(await passwordStatus());
    if (route === 'media') return NextResponse.json({ media: await listPublicImages() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Database unavailable.' }, { status: 503 });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const { action } = await ctx.params;
  const route = action.join('/');
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  try {
    if (route === 'testimonials' && body.id) {
      const items = await getTestimonials();
      const next = items.filter((item) => item.id !== String(body.id));
      if (next.length === items.length) return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });
      await saveTestimonials(next);
      return NextResponse.json({ ok: true });
    }
    if (route === 'leads' && body.id) {
      await db('leads?id=eq.' + encodeURIComponent(String(body.id)), { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      await db('site_settings?key=eq.' + LEAD_NOTE_PREFIX + encodeURIComponent(String(body.id)), { method: 'DELETE', headers: { Prefer: 'return=minimal' } }).catch(() => undefined);
      return NextResponse.json({ ok: true });
    }
    if (route === 'hunt/prospects' && body.id) {
      const id = String(body.id);
      const rows = await db<Array<{ value: Record<string, any> }>>('site_settings?key=eq.' + encodeURIComponent(HUNT_PREFIX + id) + '&select=value&limit=1');
      const prospect = rows[0]?.value;
      if (!prospect) return NextResponse.json({ error: 'Prospect not found.' }, { status: 404 });
      if (prospect.status === 'sent') return NextResponse.json({ error: 'Emailed prospects are kept so HUNT never emails the same business twice.' }, { status: 409 });
      const placeId = String(prospect.googlePlaceId || '');
      if (placeId) await saveHuntGone(placeId);
      await db('site_settings?key=eq.' + encodeURIComponent(HUNT_PREFIX + id), { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      return NextResponse.json({ ok: true });
    }
    if (route === 'proposals' && body.id) {
      const id = encodeURIComponent(String(body.id));
      const rows = await db<Array<{ status: string }>>('proposals?id=eq.' + id + '&select=status&limit=1');
      if (!rows[0]) return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 });
      if (!PROPOSAL_DELETABLE.includes(rows[0].status)) return NextResponse.json({ error: 'Accepted or paid proposals are kept as a record. Change the status instead of deleting.' }, { status: 409 });
      await db('proposals?id=eq.' + id, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      return NextResponse.json({ ok: true });
    }
    if (route === 'media' && typeof body.path === 'string') {
      await deletePublicImage(body.path);
      return NextResponse.json({ ok: true });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Delete failed.' }, { status: 503 });
  }
  return NextResponse.json({ error: 'Invalid delete request.' }, { status: 400 });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { action } = await ctx.params;
  const route = action.join('/');
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  try {
    if (route === 'testimonials' && body.id) {
      const items = await getTestimonials();
      const index = items.findIndex((item) => item.id === String(body.id));
      if (index < 0) return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });
      const patch: Record<string, unknown> = {};
      if (body.status !== undefined) {
        if (!['pending', 'approved', 'archived'].includes(String(body.status))) return NextResponse.json({ error: 'Invalid testimonial status.' }, { status: 400 });
        patch.status = String(body.status);
      }
      if (body.displayed !== undefined) {
        if (typeof body.displayed !== 'boolean') return NextResponse.json({ error: 'Display setting must be true or false.' }, { status: 400 });
        patch.displayed = body.displayed;
      }
      const nextItem = { ...items[index], ...patch, updatedAt: new Date().toISOString() };
      if (nextItem.status !== 'approved') nextItem.displayed = false;
      items[index] = nextItem;
      await saveTestimonials(items);
      return NextResponse.json({ ok: true, testimonial: nextItem });
    }
    if (route === 'hunt/prospects' && body.id) {
      const id = String(body.id);
      const rows = await db<Array<{ value: Record<string, any> }>>('site_settings?key=eq.' + encodeURIComponent(HUNT_PREFIX + id) + '&select=value&limit=1');
      const current = rows[0]?.value;
      if (!current) return NextResponse.json({ error: 'Prospect not found.' }, { status: 404 });
      const next = { ...current };
      if (body.email !== undefined) {
        const email = String(body.email || '').trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
        next.email = email;
      }
      if (body.subject !== undefined) next.subject = String(body.subject || '').slice(0, 180);
      if (body.draft !== undefined) next.draft = String(body.draft || '').slice(0, 12000);
      if (['whatsapp_sent','skipped'].includes(String(body.status || ''))) next.status = body.status;
      await saveHuntRow(id, next);
      return NextResponse.json({ ok: true });
    }
    if (route === 'leads' && body.id && (body.notes !== undefined || body.followUp !== undefined)) {
      const id = String(body.id);
      if (!ID_RE.test(id)) return NextResponse.json({ error: 'Invalid enquiry.' }, { status: 400 });
      const notes = String(body.notes ?? '').trim();
      const followUp = String(body.followUp ?? '').trim();
      if (notes.length > 4000) return NextResponse.json({ error: 'Notes can be up to 4,000 characters.' }, { status: 400 });
      if (followUp && !validDate(followUp)) return NextResponse.json({ error: 'Choose a valid follow-up date.' }, { status: 400 });
      const exists = await db<Array<{ id: string }>>('leads?id=eq.' + id + '&select=id&limit=1');
      if (!exists[0]) return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
      if (!notes && !followUp) {
        await db('site_settings?key=eq.' + LEAD_NOTE_PREFIX + id, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      } else {
        await db('site_settings?on_conflict=key', {
          method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ key: LEAD_NOTE_PREFIX + id, value: { notes, followUp, updatedAt: new Date().toISOString() }, updated_at: new Date().toISOString() }),
        });
      }
      return NextResponse.json({ ok: true, notes, follow_up: followUp });
    }
    if (route === 'leads' && body.id && leadStatuses.includes(body.status)) {
      await db('leads?id=eq.' + encodeURIComponent(body.id), {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: body.status, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true });
    }
    if (route === 'proposals' && body.id && body.edit && typeof body.edit === 'object') {
      const id = encodeURIComponent(String(body.id));
      const rows = await db<Array<{ status: string }>>('proposals?id=eq.' + id + '&select=status&limit=1');
      if (!rows[0]) return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 });
      if (PROPOSAL_EDIT_LOCKED.includes(rows[0].status)) return NextResponse.json({ error: 'This proposal has been accepted or paid, so its terms are locked. Duplicate it to make a changed version.' }, { status: 409 });
      const cleaned = cleanProposalFields(body.edit as Record<string, unknown>);
      if ('error' in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 });
      await db('proposals?id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ ...cleaned.fields, updated_at: new Date().toISOString() }) });
      return NextResponse.json({ ok: true, proposal: cleaned.fields });
    }
    if (route === 'proposals' && body.id && proposalStatuses.includes(body.status)) {
      await db('proposals?id=eq.' + encodeURIComponent(body.id), {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: body.status, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Update failed.' }, { status: 503 });
  }
  return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });
}
