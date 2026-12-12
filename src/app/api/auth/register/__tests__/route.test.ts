import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// La registrazione non deve mai creare un account su un'email non verificata.
const h = vi.hoisted(() => ({
  check: 'ok' as 'ok' | 'expired' | 'too_many' | 'invalid',
  existing: null as { id: string } | null,
  issued: [] as Array<{ email: string; purpose: string }>,
  created: [] as Array<Record<string, unknown>>,
}));

vi.mock('@/lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true, retryAfter: 0 }),
  rateLimitKey: (_req: unknown, k: string) => k,
}));
vi.mock('../../../../../lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true, retryAfter: 0 }),
  rateLimitKey: (_req: unknown, k: string) => k,
}));

vi.mock('@/lib/room/emailProof', () => ({
  issueEmailCode: async (email: string, purpose: string) => { h.issued.push({ email, purpose }); },
  consumeEmailCode: async () => h.check,
  findAuthUserByEmail: async () => h.existing,
  codeErrorMessage: () => ({ message: 'Codice non valido', status: 401 }),
}));

vi.mock('../../../../../lib/supabase-admin', () => ({
  supabaseAdmin: {
    auth: {
      admin: {
        createUser: async (payload: Record<string, unknown>) => {
          h.created.push(payload);
          return { data: { user: { id: 'new-user' } }, error: null };
        },
      },
    },
    from: () => ({
      insert: (row: Record<string, unknown>) => ({
        select: () => ({ single: async () => ({ data: { ...row, created_at: 'now' }, error: null }) }),
      }),
    }),
  },
  freshAuthClient: () => ({
    auth: {
      signInWithPassword: async () => ({
        data: { session: { access_token: 'at', refresh_token: 'rt' } },
        error: null,
      }),
    },
  }),
}));

const { POST } = await import('../route');

const req = (body: Record<string, unknown>) =>
  new NextRequest('http://localhost/api/auth/register', { method: 'POST', body: JSON.stringify(body) });

const base = { name: 'Ada', email: 'Ada@Example.it', password: 'password123' };

beforeEach(() => {
  h.check = 'ok';
  h.existing = null;
  h.issued = [];
  h.created = [];
});

describe('POST /api/auth/register', () => {
  it('senza codice invia solo il codice, nessun account creato', async () => {
    const res = await POST(req(base));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.requiresEmailConfirmation).toBe(true);
    expect(json.token).toBeUndefined();
    expect(h.issued).toEqual([{ email: 'ada@example.it', purpose: 'register' }]);
    expect(h.created).toEqual([]);
  });

  it('codice errato: nessun account creato', async () => {
    h.check = 'invalid';
    const res = await POST(req({ ...base, code: '123456' }));
    expect(res.status).toBe(401);
    expect(h.created).toEqual([]);
  });

  it('email già registrata: 409 e account esistente intatto', async () => {
    h.existing = { id: 'victim' };
    const res = await POST(req({ ...base, code: '123456' }));
    expect(res.status).toBe(409);
    expect(h.created).toEqual([]);
  });

  it('codice valido: crea l\'account con email verificata e restituisce la sessione', async () => {
    const res = await POST(req({ ...base, code: '123456' }));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(h.created).toHaveLength(1);
    expect(h.created[0]).toMatchObject({ email: 'ada@example.it', email_confirm: true });
    expect(json.token).toBe('at');
  });
});
