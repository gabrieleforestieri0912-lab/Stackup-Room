import type Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminEmail } from '@/lib/room/admin';

// Abbonamento alla Room: community (chat, stanze, rete, eventi) e classifiche
// sono riservate agli abbonati. Lo stato arriva SOLO dal webhook Stripe
// (service role): il client non può scriverlo (vedi migrazione 018).

export type RoomSubscription = {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  price_id: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
};

/** Stati Stripe che danno accesso. `past_due` no: il pagamento è fallito. */
export const ACTIVE_STATUSES = ['active', 'trialing'] as const;

/** Prezzo Stripe dell'abbonamento Room (env), null se non configurato. */
export function roomPriceId(): string | null {
  const id = process.env.STRIPE_ROOM_PRICE_ID?.trim();
  return id ? id : null;
}

/** Regola di accesso, pura e testabile. */
export function isActiveSubscription(
  sub: Pick<RoomSubscription, 'status' | 'current_period_end'> | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!sub) return false;
  if (!(ACTIVE_STATUSES as readonly string[]).includes(sub.status)) return false;
  if (sub.current_period_end && new Date(sub.current_period_end).getTime() < now.getTime()) return false;
  return true;
}

export async function getRoomSubscription(userId: string): Promise<RoomSubscription | null> {
  const { data } = await supabaseAdmin.from('room_subscriptions').select('*').eq('user_id', userId).maybeSingle();
  return (data as RoomSubscription | null) ?? null;
}

/** Accesso a community e classifiche: abbonamento attivo, oppure admin. */
export async function hasRoomAccess(user: { id: string; email?: string | null }): Promise<boolean> {
  if (isAdminEmail(user.email)) return true;
  return isActiveSubscription(await getRoomSubscription(user.id));
}

function periodEnd(sub: Stripe.Subscription): string | null {
  // Le versioni recenti dell'API Stripe spostano current_period_end sugli item.
  const top = (sub as unknown as { current_period_end?: number }).current_period_end;
  const item = sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined;
  const ts = top ?? item?.current_period_end;
  return typeof ts === 'number' ? new Date(ts * 1000).toISOString() : null;
}

/**
 * Salva lo stato di un abbonamento Stripe. L'utente si ricava dai metadata
 * (impostati al checkout) o, in mancanza, dal customer già registrato.
 * Restituisce l'id utente aggiornato, o null se non è riconducibile a nessuno.
 */
export async function upsertFromStripe(sub: Stripe.Subscription, fallbackUserId?: string | null): Promise<string | null> {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id ?? null;
  let userId = (sub.metadata?.user_id as string | undefined) || fallbackUserId || null;
  if (!userId && customerId) {
    const { data } = await supabaseAdmin.from('room_subscriptions').select('user_id').eq('stripe_customer_id', customerId).maybeSingle();
    userId = (data?.user_id as string | undefined) ?? null;
  }
  if (!userId) return null;

  const priceId = sub.items?.data?.[0]?.price?.id ?? null;
  const expected = roomPriceId();
  // Un abbonamento a un altro prodotto Stripe non dà accesso alla Room.
  if (expected && priceId && priceId !== expected) return null;

  const { error } = await supabaseAdmin.from('room_subscriptions').upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: sub.id,
      status: sub.status,
      price_id: priceId,
      current_period_end: periodEnd(sub),
      cancel_at_period_end: Boolean(sub.cancel_at_period_end),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
  return userId;
}
