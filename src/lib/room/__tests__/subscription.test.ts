import { describe, it, expect, vi, beforeEach } from 'vitest';
import type Stripe from 'stripe';

const h = vi.hoisted(() => ({
  row: null as Record<string, unknown> | null,
  upserts: [] as Array<Record<string, unknown>>,
  profile: { id: 'u1', handle: 'ada', anonymous_mode: false } as Record<string, unknown> | null,
  user: { id: 'u1', email: 'ada@test.it' } as { id: string; email: string } | null,
}));

vi.mock('@/lib/supabase-admin', () => ({
  supabaseAdmin: {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: table === 'profiles' ? h.profile : h.row, error: null }),
        }),
      }),
      upsert: async (row: Record<string, unknown>) => {
        h.upserts.push(row);
        return { error: null };
      },
    }),
  },
}));
vi.mock('@/lib/room/api', () => ({
  requireUser: async () => (h.user ? { error: null, user: h.user } : { error: new Response(null, { status: 401 }), user: null }),
}));
vi.mock('@/lib/room/flags', () => ({ requiresMembershipEnabled: async () => true }));

const { isActiveSubscription, upsertFromStripe, roomPrices, availablePlans, roomPriceId, isRoomPrice } = await import('../subscription');
const { requireSubscriber } = await import('../community');

const req = () => new Request('http://localhost/api/room/chat') as unknown as Parameters<typeof requireSubscriber>[0];

beforeEach(() => {
  h.row = null;
  h.upserts = [];
  h.profile = { id: 'u1', handle: 'ada', anonymous_mode: false };
  h.user = { id: 'u1', email: 'ada@test.it' };
  vi.stubEnv('ADMIN_EMAILS', 'boss@test.it');
  vi.stubEnv('STRIPE_ROOM_PRICE_ID', 'price_room');
});

describe('isActiveSubscription', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  it('attivo o in prova, periodo non scaduto: accesso', () => {
    expect(isActiveSubscription({ status: 'active', current_period_end: '2027-01-12T00:00:00Z' }, now)).toBe(true);
    expect(isActiveSubscription({ status: 'trialing', current_period_end: null }, now)).toBe(true);
  });
  it('pagamento fallito, disdetto o scaduto: niente accesso', () => {
    expect(isActiveSubscription({ status: 'past_due', current_period_end: '2027-01-12T00:00:00Z' }, now)).toBe(false);
    expect(isActiveSubscription({ status: 'canceled', current_period_end: '2027-01-12T00:00:00Z' }, now)).toBe(false);
    expect(isActiveSubscription({ status: 'active', current_period_end: '2026-12-01T00:00:00Z' }, now)).toBe(false);
    expect(isActiveSubscription(null, now)).toBe(false);
  });
});

describe('requireSubscriber', () => {
  it('senza abbonamento: 403 SUBSCRIPTION_REQUIRED', async () => {
    const { error } = await requireSubscriber(req());
    expect(error?.status).toBe(403);
    expect((await error!.json()).code).toBe('SUBSCRIPTION_REQUIRED');
  });
  it('abbonato con handle: passa', async () => {
    h.row = { status: 'active', current_period_end: '2999-01-01T00:00:00Z' };
    const { error, user } = await requireSubscriber(req());
    expect(error).toBeNull();
    expect(user?.id).toBe('u1');
  });
  it('abbonato senza handle: 403 HANDLE_REQUIRED', async () => {
    h.row = { status: 'active', current_period_end: null };
    h.profile = { id: 'u1', handle: null };
    const { error } = await requireSubscriber(req());
    expect((await error!.json()).code).toBe('HANDLE_REQUIRED');
  });
  it('admin: passa anche senza abbonamento', async () => {
    h.user = { id: 'u9', email: 'boss@test.it' };
    const { error } = await requireSubscriber(req());
    expect(error).toBeNull();
  });
});

describe('upsertFromStripe', () => {
  const sub = (over: Partial<Stripe.Subscription> = {}, price = 'price_room') =>
    ({
      id: 'sub_1',
      status: 'active',
      customer: 'cus_1',
      cancel_at_period_end: false,
      metadata: { user_id: 'u1' },
      items: { data: [{ price: { id: price }, current_period_end: 1893456000 }] },
      ...over,
    }) as unknown as Stripe.Subscription;

  it("salva stato, periodo e customer dell'abbonamento Room", async () => {
    expect(await upsertFromStripe(sub())).toBe('u1');
    expect(h.upserts[0]).toMatchObject({
      user_id: 'u1',
      status: 'active',
      stripe_customer_id: 'cus_1',
      stripe_subscription_id: 'sub_1',
      price_id: 'price_room',
      current_period_end: '2030-01-01T00:00:00.000Z',
    });
  });
  it('ignora abbonamenti a un altro prezzo Stripe', async () => {
    expect(await upsertFromStripe(sub({}, 'price_altro'))).toBeNull();
    expect(h.upserts).toEqual([]);
  });
  it('senza metadata ritrova l’utente dal customer già registrato', async () => {
    h.row = { user_id: 'u1' };
    expect(await upsertFromStripe(sub({ metadata: {} }))).toBe('u1');
  });
});

describe('piani a pagamento', () => {
  it('legge STRIPE_ROOM_PRICES per piano, nell\'ordine della landing', () => {
    vi.stubEnv('STRIPE_ROOM_PRICE_ID', '');
    vi.stubEnv('STRIPE_ROOM_PRICES', '3mesi:price_3m, annuale:price_1y,6mesi:price_6m,sconosciuto:price_x');
    expect(roomPrices()).toEqual({ annuale: 'price_1y', '6mesi': 'price_6m', '3mesi': 'price_3m' });
    expect(availablePlans()).toEqual(['annuale', '6mesi', '3mesi']);
    expect(roomPriceId('6mesi')).toBe('price_6m');
    expect(roomPriceId()).toBe('price_1y');
    expect(isRoomPrice('price_3m')).toBe(true);
    expect(isRoomPrice('price_x')).toBe(false);
  });
  it('STRIPE_ROOM_PRICE_ID da solo vale come piano annuale', () => {
    vi.stubEnv('STRIPE_ROOM_PRICES', '');
    vi.stubEnv('STRIPE_ROOM_PRICE_ID', 'price_room');
    expect(availablePlans()).toEqual(['annuale']);
    expect(roomPriceId('3mesi')).toBeNull();
  });
  it('nessun prezzo: nessun piano acquistabile', () => {
    vi.stubEnv('STRIPE_ROOM_PRICES', '');
    vi.stubEnv('STRIPE_ROOM_PRICE_ID', '');
    expect(availablePlans()).toEqual([]);
    expect(roomPriceId()).toBeNull();
  });
  it('accetta abbonamenti a qualsiasi piano Room configurato', async () => {
    vi.stubEnv('STRIPE_ROOM_PRICES', 'annuale:price_1y,3mesi:price_3m');
    const sub = {
      id: 'sub_2', status: 'active', customer: 'cus_2', cancel_at_period_end: false,
      metadata: { user_id: 'u1' }, items: { data: [{ price: { id: 'price_3m' }, current_period_end: 1893456000 }] },
    } as unknown as Stripe.Subscription;
    expect(await upsertFromStripe(sub)).toBe('u1');
  });
});
