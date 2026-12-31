import { NextResponse } from 'next/server';
import { verifyWebhookSignature, paystackConfigured } from '@/lib/paystack';
import { finalizePayment } from '@/lib/builder-billing-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!paystackConfigured()) return NextResponse.json({ message: 'Not configured.' }, { status: 503 });
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get('x-paystack-signature'))) return NextResponse.json({ message: 'Invalid signature.' }, { status: 401 });
  let event: any;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 }); }
  if (event?.event === 'charge.success' && typeof event.data?.reference === 'string') {
    try { await finalizePayment(event.data.reference); }
    catch (error) {
      console.error('Paystack webhook failed:', error instanceof Error ? error.message : 'unknown');
      return NextResponse.json({ message: 'Try again.' }, { status: 500 }); // Paystack retries
    }
  }
  return NextResponse.json({ received: true });
}
