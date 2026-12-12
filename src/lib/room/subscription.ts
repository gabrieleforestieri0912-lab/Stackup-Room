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

/** Piani a pagamento, nello stesso ordine della landing (sezione prezzi). */
export const ROOM_PLANS = ['annuale', '6mesi', '3mesi'] as const;
export type RoomPlan = (typeof ROOM_PLANS)[number];
export const PLAN_LABELS: Record<RoomPlan, string> = { annuale: 'Annuale', '6mesi': '6 mesi', '3mesi': '3 mesi' };

export function isRoomPlan(v: unknown): v is RoomPlan {
  return typeof v === 'string' && (ROOM_PLANS as readonly string[]).includes(v);
}

/**
 * Prezzi Stripe per piano, dalle env:
 *   STRIPE_ROOM_PRICES="annuale:price_…,6mesi:price_…,3mesi:price_…"
 *   STRIPE_ROOM_PRICE_ID=price_…   (compatibilità: vale come piano annuale)
 */
export function roomPrices(): Partial<Record<RoomPlan, string>> {
  const out: Partial<Record<RoomPlan, string>> = {};
  for (const pair of (process.env.STRIPE_ROOM_PRICES || '').split(',')) {
    const [plan, price] = pair.split(':').map((x) => x?.trim());
    if (isRoomPlan(plan) && price) out[plan] = price;
  }
  const legacy = process.env.STRIPE_ROOM_PRICE_ID?.trim();
  if (legacy && !out.annuale) out.annuale = legacy;
  return out;
}

/** Piani acquistabili adesso (con prezzo configurato), in ordine. */
export function availablePlans(): RoomPlan[] {
  const prices = roomPrices();
  return ROOM_PLANS.filter((p) => Boolean(prices[p]));
}

/** Prezzo Stripe del piano, o del primo piano disponibile. Null se nessuno. */
export function roomPriceId(plan?: RoomPlan): string | null {
  const prices = roomPrices();
  if (plan) return prices[plan] ?? null;
  const first = availablePlans()[0];
  return first ? prices[first]! : null;
}

/** Il prezzo appartiene a uno dei piani Room? */
export function isRoomPrice(priceId: string | null | undefined): boolean {
  return Boolean(priceId) && Object.values(roomPrices()).includes(priceId as string);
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
  // Un abbonamento a un altro prodotto Stripe non dà accesso alla Room.
  if (availablePlans().length > 0 && priceId && !isRoomPrice(priceId)) return null;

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
