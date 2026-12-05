import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { clientIp, isLimited, record } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  });

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// Temporary, authenticated smoke test. It sends Meta's approved hello_world
// template from the configured WhatsApp Cloud API number to one recipient.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const suppliedKey = url.searchParams.get('key') || '';
  const expectedKey = process.env.WHATSAPP_TEST_KEY || '';

  if (!expectedKey || !suppliedKey || !safeEqual(suppliedKey, expectedKey)) {
    return json({ ok: false, error: 'Unauthorized test request.' }, 401);
  }

  const ip = clientIp(req);
  const limitKey = 'whatsapp-test:' + ip;
  if (isLimited(limitKey, 3, 60 * 60_000)) {
    return json({ ok: false, error: 'Test limit reached. Try again later.' }, 429);
  }

  const to = (url.searchParams.get('to') || '').replace(/\\D/g, '');
  if (!/^\\d{8,15}$/.test(to)) {
    return json({ ok: false, error: 'Enter the recipient number with country code, digits only.' }, 400);
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    return json({ ok: false, error: 'WhatsApp API credentials are not fully configured.' }, 503);
  }

  record(limitKey, 60 * 60_000);

  try {
    const response = await fetch(`https://graph.facebook.com/v27.0/${encodeURIComponent(phoneNumberId)}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'template',
        template: {
          name: 'hello_world',
          language: { code: 'en_US' },
        },
      }),
      cache: 'no-store',
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const providerMessage = typeof result?.error?.message === 'string'
        ? result.error.message.slice(0, 500)
        : 'Meta rejected the test message.';
      return json({
        ok: false,
        error: providerMessage,
        metaCode: result?.error?.code ?? null,
        metaSubcode: result?.error?.error_subcode ?? null,
      }, response.status >= 400 && response.status < 500 ? 400 : 502);
    }

    return json({
      ok: true,
      message: 'Meta accepted the WhatsApp test message.',
      to,
      messageId: result?.messages?.[0]?.id ?? null,
      status: 'accepted_by_meta',
      note: 'Accepted does not guarantee delivery. Check the recipient WhatsApp inbox.',
    });
  } catch {
    return json({ ok: false, error: 'Could not reach the WhatsApp API. Please try again.' }, 502);
  }
}
