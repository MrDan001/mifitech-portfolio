import { NextResponse } from 'next/server';
import { db, isAdmin } from '@/lib/backend';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type WaMessage = {
  id: string;
  direction: 'in' | 'out';
  type: string;
  text: string;
  status: string;
  timestamp: string;
};

type WaConversation = {
  phone: string;
  name: string;
  messages: WaMessage[];
  lastMessage: string;
  lastMessageAt: string;
  lastDirection: 'in' | 'out';
};

const PREFIX = 'whatsapp_conversation_';
const json = (data: Record<string, unknown>, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function cleanPhone(value: unknown) {
  return String(value || '').replace(/\D/g, '');
}

async function saveConversation(conversation: WaConversation) {
  await db('site_settings?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      key: PREFIX + conversation.phone,
      value: conversation,
      updated_at: new Date().toISOString(),
    }),
  });
}

export async function GET() {
  if (!await isAdmin()) return json({ error: 'Unauthorised.' }, 401);
  try {
    const rows = await db<Array<{ value: WaConversation; updated_at?: string }>>(
      'site_settings?key=like.' + PREFIX + '*&select=value,updated_at&order=updated_at.desc&limit=200'
    );
    const conversations = rows.map((row) => row.value).filter((row) => row && /^\d{8,15}$/.test(row.phone));
    return json({ conversations });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Could not load WhatsApp conversations.' }, 503);
  }
}

export async function POST(req: Request) {
  if (!await isAdmin()) return json({ error: 'Unauthorised.' }, 401);
  const body = await req.json().catch(() => ({}));
  const to = cleanPhone(body.to);
  const mode = body.mode === 'text' ? 'text' : 'template';
  const text = String(body.text || '').trim();

  if (!/^\d{8,15}$/.test(to)) return json({ error: 'Enter a valid recipient number with country code.' }, 400);
  if (mode === 'text' && (!text || text.length > 4096)) return json({ error: 'Enter a message between 1 and 4,096 characters.' }, 400);

  let previous: WaConversation | null = null;
  try {
    const rows = await db<Array<{ value: WaConversation }>>(
      'site_settings?key=eq.' + encodeURIComponent(PREFIX + to) + '&select=value&limit=1'
    );
    previous = rows[0]?.value || null;
  } catch { /* first message in a new thread */ }

  if (mode === 'text') {
    const latestInbound = [...(previous?.messages || [])].reverse().find((message) => message.direction === 'in');
    const inboundAt = latestInbound ? new Date(latestInbound.timestamp).getTime() : 0;
    if (!inboundAt || Date.now() - inboundAt > 24 * 60 * 60 * 1000) {
      return json({ error: 'Free-form text is only allowed within 24 hours after the customer messages you. Send an approved template to start or reopen the conversation.' }, 400);
    }
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return json({ error: 'WhatsApp Cloud API credentials are not configured.' }, 503);

  const payload = mode === 'template'
    ? {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'template',
        template: { name: 'hello_world', language: { code: 'en_US' } },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: text },
      };

  try {
    const response = await fetch(
      'https://graph.facebook.com/v27.0/' + encodeURIComponent(phoneNumberId) + '/messages',
      {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      }
    );
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const providerError = result?.error || {};
      return json({
        error: typeof providerError.message === 'string' ? providerError.message.slice(0, 500) : 'Meta rejected the message.',
        metaCode: providerError.code ?? null,
        metaSubcode: providerError.error_subcode ?? null,
        details: providerError.error_data?.details ?? null,
      }, 400);
    }

    const now = new Date().toISOString();
    const messageId = String(result?.messages?.[0]?.id || 'local-' + Date.now());
    const message: WaMessage = {
      id: messageId,
      direction: 'out',
      type: mode,
      text: mode === 'template' ? 'WhatsApp test template: hello_world' : text,
      status: 'sent_to_meta',
      timestamp: now,
    };
    const conversation: WaConversation = {
      phone: to,
      name: previous?.name || to,
      messages: [...(previous?.messages || []), message].slice(-100),
      lastMessage: message.text,
      lastMessageAt: now,
      lastDirection: 'out',
    };
    try { await saveConversation(conversation); } catch { /* Meta send succeeded; webhook can still reconcile status. */ }

    return json({
      ok: true,
      message: 'Meta accepted the message.',
      messageId,
      to,
      status: 'accepted_by_meta',
      note: 'Acceptance is not a delivery receipt. Check the recipient WhatsApp and webhook status.',
    });
  } catch {
    return json({ error: 'Could not reach the WhatsApp Cloud API.' }, 502);
  }
}
