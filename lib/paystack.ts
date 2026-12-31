// Thin wrapper around Paystack. The secret key stays on the server (PAYSTACK_SECRET_KEY in Vercel).
import { createHmac, timingSafeEqual } from 'node:crypto';

const BASE = 'https://api.paystack.co';
const secretKey = () => {
  const key = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not configured.');
  return key;
};
export const paystackConfigured = () => !!(process.env.PAYSTACK_SECRET_KEY || '').trim();

export async function initializeTransaction(input: { email: string; amountNaira: number; reference: string; callbackUrl: string; metadata?: Record<string, unknown> }) {
  const res = await fetch(BASE + '/transaction/initialize', {
    method: 'POST', cache: 'no-store',
    headers: { Authorization: 'Bearer ' + secretKey(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: input.email, amount: Math.round(input.amountNaira * 100), reference: input.reference, callback_url: input.callbackUrl, currency: 'NGN', metadata: input.metadata }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.status) throw new Error(data.message || 'Could not start the Paystack payment.');
  return data.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(BASE + '/transaction/verify/' + encodeURIComponent(reference), { cache: 'no-store', headers: { Authorization: 'Bearer ' + secretKey() } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.status) throw new Error(data.message || 'Could not verify the Paystack payment.');
  return data.data as { status: string; reference: string; amount: number; currency?: string };
}

/** Paystack signs each webhook with HMAC-SHA512 of the raw body. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature || !/^[0-9a-f]+$/i.test(signature)) return false;
  const expected = Buffer.from(createHmac('sha512', secretKey()).update(rawBody).digest('hex'), 'hex');
  const given = Buffer.from(signature, 'hex');
  return expected.length === given.length && timingSafeEqual(expected, given);
}
