import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Task senza startup: si creano e si leggono come "in arrivo".
const h = vi.hoisted(() => ({
  inserted: null as Record<string, unknown> | null,
  filters: [] as string[],
  owns: true,
}));

function chain() {
  const c: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'order']) c[m] = (...a: unknown[]) => { h.filters.push(`${m}:${a.join(',')}`); return c; };
  c.is = (col: string, v: unknown) => { h.filters.push(`is:${col},${v}`); return c; };
  c.or = (expr: string) => { h.filters.push(`or:${expr}`); return c; };
  c.then = (res: (v: unknown) => unknown) => Promise.resolve({ data: [] }).then(res);
  c.insert = (row: Record<string, unknown>) => {
    h.inserted = row;
    return { select: () => ({ single: async () => ({ data: { id: 't1', ...row }, error: null }) }) };
  };
  return c;
}

vi.mock('@/lib/supabase-admin', () => ({ supabaseAdmin: { from: () => chain() } }));
vi.mock('@/lib/room/api', async () => {
  const { NextResponse } = await import('next/server');
  return {
    requireUser: async () => ({ user: { id: 'u1' } }),
    ownStartup: async () => h.owns,
    unauthorized: () => NextResponse.json({}, { status: 401 }),
  };
});

const { GET, POST } = await import('../route');

const SID = '11111111-2222-3333-4444-555555555555';

beforeEach(() => {
  h.inserted = null;
  h.filters = [];
  h.owns = true;
});

describe('POST /api/room/tasks', () => {
  it('crea una task senza startup', async () => {
    const res = await POST(new NextRequest('http://x/api/room/tasks', { method: 'POST', body: JSON.stringify({ title: 'Scrivere il pitch' }) }));
    expect(res.status).toBe(201);
    expect(h.inserted).toMatchObject({ user_id: 'u1', startup_id: null, title: 'Scrivere il pitch' });
  });
  it('rifiuta una startup che non è tua', async () => {
    h.owns = false;
    const res = await POST(new NextRequest('http://x/api/room/tasks', { method: 'POST', body: JSON.stringify({ title: 'X', startup_id: SID }) }));
    expect(res.status).toBe(404);
    expect(h.inserted).toBeNull();
  });
  it('senza titolo: 400', async () => {
    const res = await POST(new NextRequest('http://x/api/room/tasks', { method: 'POST', body: JSON.stringify({}) }));
    expect(res.status).toBe(400);
  });
});

describe('GET /api/room/tasks', () => {
  it('unassigned=1 legge solo le task senza startup', async () => {
    await GET(new NextRequest('http://x/api/room/tasks?unassigned=1'));
    expect(h.filters).toContain('is:startup_id,null');
  });
  it('include_unassigned=1 unisce startup e task senza startup', async () => {
    await GET(new NextRequest(`http://x/api/room/tasks?startup_id=${SID}&include_unassigned=1`));
    expect(h.filters).toContain(`or:startup_id.eq.${SID},startup_id.is.null`);
  });
  it('startup_id non valido: 404 senza query', async () => {
    const res = await GET(new NextRequest('http://x/api/room/tasks?startup_id=abc),user_id.neq.x'));
    expect(res.status).toBe(404);
  });
});
