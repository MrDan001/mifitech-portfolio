import { NextResponse } from "next/server";
import { authConfig } from "@/lib/builder-auth";
import { getPublished } from "@/lib/published-site";
import { clientIp, isLimited, record } from "@/lib/rate-limit";
import { sendSiteEnquiryEmail } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TEN_MINUTES = 10 * 60 * 1000, HOUR = 60 * 60 * 1000;

export async function POST(request: Request) {
  const ipKey = "enquiry:ip:" + clientIp(request);
  if (isLimited(ipKey, 5, TEN_MINUTES)) return NextResponse.json({ error: "Too many messages from this connection. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": "600" } });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Please fill in the form and try again." }, { status: 400 });
  const slug = String(body.siteSlug || "").trim();
  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  // A hidden field real visitors never fill in: robots do.
  if (String(body.website || "").trim()) return NextResponse.json({ ok: true }, { status: 201 });
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return NextResponse.json({ error: "This website is not available." }, { status: 404 });
  if (!name || name.length > 120) return NextResponse.json({ error: "Please tell us your name." }, { status: 400 });
  if (!phone && !email) return NextResponse.json({ error: "Add a phone number or an email so we can reply." }, { status: 400 });
  if (phone && !/^[+0-9 ()-]{7,24}$/.test(phone)) return NextResponse.json({ error: "That phone number does not look right." }, { status: 400 });
  if (email && (!/^\S+@\S+\.\S{2,}$/.test(email) || email.length > 254)) return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  if (!message || message.length > 2000) return NextResponse.json({ error: "Please write a short message (up to 2000 characters)." }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Please tick the box so we may contact you about this enquiry." }, { status: 400 });

  const site = await getPublished(slug);
  if (!site) return NextResponse.json({ error: "This website is not available." }, { status: 404 });
  const siteKey = "enquiry:site:" + site.site.id;
  if (isLimited(siteKey, 40, HOUR)) return NextResponse.json({ error: "This website is receiving many messages right now. Please try again shortly." }, { status: 429, headers: { "Retry-After": "600" } });
  record(ipKey, TEN_MINUTES); record(siteKey, HOUR);

  const { url, key } = authConfig();
  if (!url || !key) return NextResponse.json({ error: "Enquiries are not available right now." }, { status: 503 });
  const saved = await fetch(`${url}/rest/v1/rpc/builder_submit_enquiry`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_site_id: site.site.id, p_payload: { name, phone, email, message }, p_consent: true }),
    cache: "no-store",
  });
  if (!saved.ok) return NextResponse.json({ error: "We could not send your message. Please try again, or contact us by phone." }, { status: 503 });

  const ownerEmail = String(site.site.settings?.contact?.email || "").trim();
  if (ownerEmail) await sendSiteEnquiryEmail({ to: ownerEmail, siteName: site.site.name, name, phone, email, message: message.slice(0, 1200), siteId: site.site.id }).catch(() => false);
  return NextResponse.json({ ok: true }, { status: 201 });
}
