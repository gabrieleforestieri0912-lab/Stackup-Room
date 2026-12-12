import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { requireUser, unauthorized } from '@/lib/room/api';
import { getRoomSubscription } from '@/lib/room/subscription';

export const runtime = 'nodejs';

// Portale clienti Stripe: cambio carta, fatture, disdetta.
export async function POST(req: NextRequest) {
  const { user } = await requireUser(req);
  if (!user) return unauthorized();
  const sub = await getRoomSubscription(user.id);
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!sub?.stripe_customer_id || !stripeKey) {
    return NextResponse.json({ message: 'Nessun abbonamento da gestire.' }, { status: 404 });
  }
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  try {
    const stripe = new Stripe(stripeKey);
    const portal = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: `${baseUrl}/room/settings`,
    });
    return NextResponse.json({ url: portal.url });
  } catch (e) {
    console.error('[room-sub-portal]', e instanceof Error ? e.message : e);
    return NextResponse.json({ message: 'Portale non disponibile. Riprova.' }, { status: 502 });
  }
}
