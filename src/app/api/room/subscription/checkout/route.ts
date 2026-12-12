import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { requireUser, unauthorized } from '@/lib/room/api';
import { rateLimit, rateLimitKey } from '@/lib/rateLimit';
import { getRoomSubscription, isActiveSubscription, isRoomPlan, roomPriceId } from '@/lib/room/subscription';

export const runtime = 'nodejs';

// Crea la sessione Stripe Checkout per l'abbonamento Room. Prezzo dall'env,
// mai dal client; l'utente viaggia in client_reference_id e nei metadata
// dell'abbonamento, così il webhook sa a chi attivarlo.
export async function POST(req: NextRequest) {
  const { user } = await requireUser(req);
  if (!user) return unauthorized();
  const rl = await rateLimit(rateLimitKey(req, `room-sub-checkout:${user.id}`), 5, 3600_000);
  if (!rl.allowed) return NextResponse.json({ message: 'Troppe richieste. Riprova più tardi.' }, { status: 429 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (body.plan !== undefined && !isRoomPlan(body.plan)) {
    return NextResponse.json({ message: 'Piano non valido.' }, { status: 400 });
  }
  const plan = isRoomPlan(body.plan) ? body.plan : undefined;
  const priceId = roomPriceId(plan);
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!priceId || !stripeKey) {
    return NextResponse.json(
      { message: plan ? 'Questo piano non è ancora disponibile.' : 'Gli abbonamenti non sono ancora attivi.' },
      { status: 503 },
    );
  }

  const current = await getRoomSubscription(user.id);
  if (isActiveSubscription(current)) {
    return NextResponse.json({ message: 'Sei già abbonato.' }, { status: 409 });
  }

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  try {
    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user.id,
      ...(current?.stripe_customer_id
        ? { customer: current.stripe_customer_id }
        : { customer_email: user.email || undefined }),
      metadata: { user_id: user.id, plan: plan ?? '' },
      subscription_data: { metadata: { user_id: user.id, plan: plan ?? '' } },
      allow_promotion_codes: true,
      success_url: `${baseUrl}/room/community?abbonamento=ok`,
      cancel_url: `${baseUrl}/room/community?abbonamento=annullato`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('[room-sub-checkout]', e instanceof Error ? e.message : e);
    return NextResponse.json({ message: 'Impossibile avviare il pagamento. Riprova.' }, { status: 502 });
  }
}
