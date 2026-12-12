import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { requireUser, unauthorized } from '@/lib/room/api';
import { isAdminEmail } from '@/lib/room/admin';
import { availablePlans, getRoomSubscription, isActiveSubscription } from '@/lib/room/subscription';

export const runtime = 'nodejs';

// Stato dell'abbonamento Room dell'utente (per paywall e impostazioni).
export async function GET(req: NextRequest) {
  const { user } = await requireUser(req);
  if (!user) return unauthorized();
  const sub = await getRoomSubscription(user.id);
  const admin = isAdminEmail(user.email);
  return NextResponse.json({
    active: admin || isActiveSubscription(sub),
    admin,
    status: sub?.status ?? null,
    current_period_end: sub?.current_period_end ?? null,
    cancel_at_period_end: Boolean(sub?.cancel_at_period_end),
    can_manage: Boolean(sub?.stripe_customer_id),
    // Senza prezzi configurati non si può ancora abbonarsi.
    available: Boolean(availablePlans().length > 0 && process.env.STRIPE_SECRET_KEY),
    plans: process.env.STRIPE_SECRET_KEY ? availablePlans() : [],
  });
}
