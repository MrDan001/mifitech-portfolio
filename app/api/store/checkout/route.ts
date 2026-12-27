import { NextResponse } from "next/server";
import { authConfig } from "@/lib/builder-auth";
import { getPublished } from "@/lib/published-site";
import { clientIp, isLimited, record } from "@/lib/rate-limit";
import { sendStoreOrderEmail } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = process.env.BUILDER_PAYMENT_PROOFS_BUCKET || "builder-payment-proofs";
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const TEN_MINUTES = 10 * 60 * 1000, HOUR = 60 * 60 * 1000;
// A browser reports the file type itself, so also check the first bytes of the file.
const startsWith = (head: Uint8Array, bytes: number[], offset = 0) => bytes.every((value, index) => head[offset + index] === value);
function looksLike(type: string, head: Uint8Array) {
  if (type === "image/jpeg") return startsWith(head, [0xff, 0xd8, 0xff]);
  if (type === "image/png") return startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (type === "image/webp") return startsWith(head, [0x52, 0x49, 0x46, 0x46]) && startsWith(head, [0x57, 0x45, 0x42, 0x50], 8);
  if (type === "application/pdf") return startsWith(head, [0x25, 0x50, 0x44, 0x46]);
  return false;
}
const SHORTAGE = /^(out_of_stock|product_changed|store_unavailable|bad_items)/;
type OrderItem = { product: string; price: string; quantity: number };
const amount = (value: string) => {
  const numeric = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return numeric ? Number(numeric[0]) : 0;
};

export async function POST(request: Request) {
  const ipKey = "checkout:ip:" + clientIp(request);
  if (isLimited(ipKey, 6, TEN_MINUTES)) return NextResponse.json({ error: "Too many orders from this connection. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": "600" } });
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Submit order details and payment proof." }, { status: 400 });
  const slug = String(form.get("siteSlug") || "").trim();
  const name = String(form.get("customerName") || "").trim();
  const email = String(form.get("customerEmail") || "").trim();
  const file = form.get("proof");
  let items: OrderItem[];
  try {
    const raw = form.get("items");
    items = raw ? JSON.parse(String(raw)) : [{ product: String(form.get("product") || "").trim(), price: String(form.get("price") || "").trim(), quantity: Number(form.get("quantity")) }];
  } catch { return NextResponse.json({ error: "The cart details are invalid. Refresh the store and try again." }, { status: 400 }); }
  if (!Array.isArray(items) || !items.length || items.length > 30 || items.some((item) => !item || typeof item.product !== "string" || !item.product.trim() || item.product.length > 180 || typeof item.price !== "string" || !item.price.trim() || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 || amount(item.price) <= 0)) {
    return NextResponse.json({ error: "Check the products and quantities in your cart." }, { status: 400 });
  }
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  if (!/^[a-z0-9-]{2,80}$/.test(slug) || !name || name.length > 120 || !/^\S+@\S+\.\S+$/.test(email) || totalQuantity > 99 || !(file instanceof File)) {
    return NextResponse.json({ error: "Check order details and choose a payment screenshot." }, { status: 400 });
  }
  if (!TYPES[file.type] || file.size < 1 || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Upload a JPG, PNG, WebP or PDF no larger than 5 MB." }, { status: 415 });

  if (!looksLike(file.type, new Uint8Array(await file.slice(0, 12).arrayBuffer()))) return NextResponse.json({ error: "That file does not look like a real JPG, PNG, WebP or PDF. Upload your payment screenshot again." }, { status: 415 });

  const site = await getPublished(slug);
  if (!site) return NextResponse.json({ error: "This store is not available." }, { status: 404 });
  const siteKey = "checkout:site:" + site.site.id;
  if (isLimited(siteKey, 40, HOUR)) return NextResponse.json({ error: "This store is receiving a lot of orders right now. Please try again shortly." }, { status: 429, headers: { "Retry-After": "600" } });
  record(ipKey, TEN_MINUTES); record(siteKey, HOUR);
  const chrome = site.site.settings?.siteChrome || {};
  if (!chrome.paymentBankName || !chrome.paymentAccountNumber) return NextResponse.json({ error: "This store has not configured bank transfer checkout." }, { status: 409 });
  const catalog = (site.snapshot.pages || []).flatMap((page: any) => (page.content_json || []).filter((block: any) => block.type === "products").flatMap((block: any) => (block.items || []).map((value: string, index: number) => ({ value, index, block }))));
  for (const item of items) {
    const match = catalog.find(({ value }: any) => value.split("|")[0].trim() === item.product.trim() && value.split("|")[1]?.trim() === item.price.trim());
    if (!match) return NextResponse.json({ error: `${item.product} has changed. Refresh the store and try again.` }, { status: 409 });
    const stock = match.block.stockCounts?.[match.index];
    // A blank entry means this product does not track stock.
    if (stock !== undefined && stock !== null && stock !== "" && Number.isFinite(Number(stock)) && Number(stock) < item.quantity) return NextResponse.json({ error: `There is not enough stock for ${item.product}.` }, { status: 409 });
  }

  const subtotal = items.reduce((sum, item) => sum + amount(item.price) * item.quantity, 0);
  const fullSummary = items.map((item) => `${item.product} × ${item.quantity}`).join(", ");
  const summary = fullSummary.length > 180 ? `${fullSummary.slice(0, 177)}…` : fullSummary;
  const unitPrice = `₦${subtotal.toLocaleString("en-NG")}`;
  const { url, key } = authConfig();
  if (!url || !key) return NextResponse.json({ error: "Checkout storage is not configured." }, { status: 503 });
  const orderId = crypto.randomUUID();
  const path = `${site.site.id}/${orderId}.${TYPES[file.type]}`;
  const upload = await fetch(`${url}/storage/v1/object/${encodeURIComponent(BUCKET)}/${path.split("/").map(encodeURIComponent).join("/")}`, { method: "POST", headers: { apikey: key, "Content-Type": file.type, "x-upsert": "false" }, body: await file.arrayBuffer(), cache: "no-store" });
  if (!upload.ok) return NextResponse.json({ error: "Payment proof upload is unavailable. Apply the checkout storage migration." }, { status: 503 });
  // One database function reserves the stock and records the order together, so two buyers cannot take the last item.
  const saved = await fetch(`${url}/rest/v1/rpc/builder_place_store_order`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({
      p_order_id: orderId, p_site_id: site.site.id, p_name: name, p_email: email, p_product: summary, p_total: unitPrice,
      p_quantity: totalQuantity, p_proof: path,
      p_items: items.map((item) => ({ product: item.product.trim(), price: item.price.trim(), quantity: item.quantity })),
    }),
    cache: "no-store",
  });
  if (!saved.ok) {
    const failure = await saved.json().catch(() => ({}));
    const reason = String(failure.message || "");
    if (reason.startsWith("out_of_stock:")) return NextResponse.json({ error: `There is not enough stock for ${reason.slice(13)}.` }, { status: 409 });
    if (SHORTAGE.test(reason)) return NextResponse.json({ error: "Your cart has changed. Refresh the store and try again." }, { status: 409 });
    return NextResponse.json({ error: "The order could not be recorded. Apply the checkout database migration." }, { status: 503 });
  }

  // Tell the store owner. A failed email never fails the customer's order.
  const ownerEmail = String(site.site.settings?.contact?.email || "").trim();
  if (ownerEmail) await sendStoreOrderEmail({ to: ownerEmail, storeName: site.site.name, customerName: name, customerEmail: email, summary: fullSummary.slice(0, 600), total: unitPrice, siteId: site.site.id }).catch(() => false);
  return NextResponse.json({ orderId, ok: true }, { status: 201 });
}
