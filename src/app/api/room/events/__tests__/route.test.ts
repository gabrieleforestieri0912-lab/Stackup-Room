import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Il calendario si vede anche senza abbonamento, ma senza link né autore.
const h = vi.hoisted(() => ({ subscriber: false }));

const EVENTS = [{ id: 'e1', user_id: 'owner-1', title: 'Demo day', description: 'Mostra cosa hai fatto', starts_at: '2999-01-01T18:00:00Z', link: 'https://meet.example.com/x' }];

function chain(table: string) {
  const c: Record<string, unknown> = {};
  for (const m of ['select', 'gte', 'order', 'limit', 'in', 'eq']) c[m] = () => c;
  c.then = (res: (v: unknown) => unknown) =>
    Promise.resolve({ data: table === 'events' ? EVENTS : [{ event_id: 'e1', user_id: 'x' }] }).then(res);
  return c;
}

vi.mock('@/lib/supabase-admin', () => ({ supabaseAdmin: { from: (t: string) => chain(t) } }));
vi.mock('@/lib/room/api', async () => {
  const { NextResponse } = await import('next/server');
  return { requireUser: async () => ({ user: { id: 'viewer' } }), unauthorized: () => NextResponse.json({}, { status: 401 }) };
});
vi.mock('@/lib/room/subscription', () => ({ hasRoomAccess: async () => h.subscriber }));
vi.mock('@/lib/room/community', () => ({
  requireSubscriber: async () => ({ error: null, user: { id: 'viewer' } }),
  authorsFor: async () => ({ 'owner-1': { handle: 'giulia', anonymous: false } }),
  blockedIds: async () => new Set(),
  displayName: (a: { handle: string } | undefined) => (a ? `@${a.handle}` : 'Anonimo'),
  notify: async () => undefined,
}));

const { GET } = await import('../route');
const req = () => new NextRequest('http://x/api/room/events');

beforeEach(() => { h.subscriber = false; });

describe('GET /api/room/events', () => {
  it('chi non è abbonato vede gli eventi senza link e senza autore', async () => {
    const json = await (await GET(req())).json();
    expect(json.locked).toBe(true);
    expect(json.events[0]).toMatchObject({ title: 'Demo day', link: null, author: 'Founder della Room', rsvps: 1 });
    expect(json.events[0].user_id).toBeUndefined();
  });
  it('chi è abbonato vede link e autore', async () => {
    h.subscriber = true;
    const json = await (await GET(req())).json();
    expect(json.locked).toBe(false);
    expect(json.events[0]).toMatchObject({ link: 'https://meet.example.com/x', author: '@giulia' });
  });
});
