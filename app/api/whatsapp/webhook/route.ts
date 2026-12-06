import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/backend';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PREFIX = 'whatsapp_conversation_';
type WaMessage = { id: string; direction: 'in' | 'out'; type: string; text: string; status: string; timestamp: string };
type WaConversation = { phone: string; name: string; messages: WaMessage[]; lastMessage: string; lastMessageAt: string; lastDirection: 'in' | 'out' };

const json = (data: Record<string, unknown>, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

async function readConversation(phone: string): Promise<WaConversation> {
  const rows = await db<Array<{ value: WaConversation }>>(
    'site_settings?key=eq.' + encodeURIComponent(PREFIX + phone) + '&select=value&limit=1'
  );
  return rows[0]?.value || {
    phone, name: phone, messages: [], lastMessage: '', lastMessageAt: new Date().toISOString(), lastDirection: 'in',
  };
}

async function saveConversation(conversation: WaConversation) {
  await db('site_settings?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: PREFIX + conversation.phone, value: conversation, updated_at: new Date().toISOString() }),
  });
}

function validSignature(raw: string, signature: string, secret: string) {
  if (!signature.startsWith('sha256=')) return false;
  const expected = Buffer.from('sha256=' + createHmac('sha256', secret).update(raw).digest('hex'));
  const supplied = Buffer.from(signature);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || '';
  if (mode === 'subscribe' && expected && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }
  return json({ error: 'Webhook verification failed.' }, 403);
}

export async function POST(req: Request) {
  const secret = process.env.WHATSAPP_APP_SECRET || '';
  if (!secret) return json({ error: 'Webhook app secret is not configured.' }, 503);
  const raw = await req.text();
  const signature = req.headers.get('x-hub-signature-256') || '';
  if (!validSignature(raw, signature, secret)) return json({ error: 'Invalid webhook signature.' }, 401);

  let payload: any;
  try { payload = JSON.parse(raw); } catch { return json({ error: 'Invalid JSON payload.' }, 400); }

  try {
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value || {};
        const contacts = Array.isArray(value.contacts) ? value.contacts : [];
        for (const incoming of value.messages || []) {
          const phone = String(incoming.from || '').replace(/\D/g, '');
          if (!/^\d{8,15}$/.test(phone)) continue;
          const contact = contacts.find((item: any) => String(item.wa_id || '').replace(/\D/g, '') === phone) || contacts[0];
          const name = String(contact?.profile?.name || phone).slice(0, 120);
          const kind = String(incoming.type || 'unknown');
          const messageText = kind === 'text'
            ? String(incoming.text?.body || '')
            : kind === 'button'
              ? String(incoming.button?.text || '[Button reply]')
              : kind === 'interactive'
                ? String(incoming.interactive?.button_reply?.title || incoming.interactive?.list_reply?.title || '[Interactive reply]')
                : '[' + kind + ' message]';
          const conversation = await readConversation(phone);
          const messageId = String(incoming.id || 'in-' + Date.now());
          if (conversation.messages.some((message) => message.id === messageId)) continue;
          const timestamp = incoming.timestamp ? new Date(Number(incoming.timestamp) * 1000).toISOString() : new Date().toISOString();
          conversation.name = name;
          const receivedMessage: WaMessage = {
            id: messageId,
            direction: 'in',
            type: kind,
            text: messageText.slice(0, 4096),
            status: 'received',
            timestamp,
          };
          conversation.messages = [...conversation.messages, receivedMessage].slice(-100);
          conversation.lastMessage = messageText.slice(0, 4096);
          conversation.lastMessageAt = timestamp;
          conversation.lastDirection = 'in';
          await saveConversation(conversation);
        }

        for (const status of value.statuses || []) {
          const phone = String(status.recipient_id || '').replace(/\D/g, '');
          if (!/^\d{8,15}$/.test(phone) || !status.id) continue;
          const conversation = await readConversation(phone);
          conversation.messages = conversation.messages.map((message) =>
            message.id === String(status.id) ? { ...message, status: String(status.status || message.status) } : message
          );
          await saveConversation(conversation);
        }
      }
    }
    return json({ ok: true });
  } catch {
    return json({ error: 'Webhook event could not be stored.' }, 500);
  }
}
