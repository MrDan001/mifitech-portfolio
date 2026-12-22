import { NextResponse } from "next/server";
import { authConfig } from "@/lib/builder-auth";
import { getPublished } from "@/lib/published-site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = process.env.BUILDER_PAYMENT_PROOFS_BUCKET || "builder-payment-proofs";
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
type OrderItem = { product: string; price: string; quantity: number };
const amount = (value: string) => {
  const numeric = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return numeric ? Number(numeric[0]) : 0;
};

export async function POST(request: Request) {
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

  const site = await getPublished(slug);
  if (!site) return NextResponse.json({ error: "This store is not available." }, { status: 404 });
  const chrome = site.site.settings?.siteChrome || {};
  if (!chrome.paymentBankName || !chrome.paymentAccountNumber) return NextResponse.json({ error: "This store has not configured bank transfer checkout." }, { status: 409 });
  const catalog = (site.snapshot.pages || []).flatMap((page: any) => (page.content_json || []).filter((block: any) => block.type === "products").flatMap((block: any) => (block.items || []).map((value: string, index: number) => ({ value, index, block }))));
  for (const item of items) {
    const match = catalog.find(({ value }: any) => value.split("|")[0].trim() === item.product.trim() && value.split("|")[1]?.trim() === item.price.trim());
    if (!match) return NextResponse.json({ error: `${item.product} has changed. Refresh the store and try again.` }, { status: 409 });
    const stock = match.block.stockCounts?.[match.index];
    if (stock !== undefined && Number(stock) < item.quantity) return NextResponse.json({ error: `There is not enough stock for ${item.product}.` }, { status: 409 });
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
  const saved = await fetch(`${url}/rest/v1/builder_store_orders`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ id: orderId, site_id: site.site.id, customer_name: name, customer_email: email, product: summary, unit_price: unitPrice, quantity: totalQuantity, proof_path: path, status: "awaiting_review" }), cache: "no-store" });
  if (!saved.ok) return NextResponse.json({ error: "The order could not be recorded. Apply the checkout database migration." }, { status: 503 });
  return NextResponse.json({ orderId, ok: true }, { status: 201 });
}
