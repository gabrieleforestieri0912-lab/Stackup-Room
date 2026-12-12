import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Il cambio email si applica solo dopo il codice inviato al NUOVO indirizzo.
const h = vi.hoisted(() => ({
  check: 'ok' as 'ok' | 'expired' | 'too_many' | 'invalid',
  owner: null as { id: string } | null,
  issued: [] as string[],
  authUpdates: [] as Array<Record<string, unknown>>,
  profileUpdates: [] as Array<Record<string, unknown>>,
}));

vi.mock('../../../../../lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true, retryAfter: 0 }),
  rateLimitKey: (_req: unknown, k: string) => k,
}));

vi.mock('@/lib/room/emailProof', () => ({
  issueEmailCode: async (email: string) => { h.issued.push(email); },
  consumeEmailCode: async () => h.check,
  findAuthUserByEmail: async () => h.owner,
  codeErrorMessage: () => ({ message: 'Codice non valido', status: 401 }),
}));

vi.mock('../../../../../lib/supabase-admin', () => ({
  getAuthUser: async () => ({ id: 'me', email: 'old@example.it' }),
  supabaseAdmin: {
    auth: {
      admin: {
        updateUserById: async (_id: string, attrs: Record<string, unknown>) => {
          h.authUpdates.push(attrs);
          return { error: null };
        },
      },
    },
    from: () => ({
      update: (row: Record<string, unknown>) => {
        h.profileUpdates.push(row);
        return { eq: async () => ({ error: null }) };
      },
    }),
  },
}));

const { POST } = await import('../route');

const req = (body: Record<string, unknown>) =>
  new NextRequest('http://localhost/api/auth/update-profile', {
    method: 'POST',
    headers: { authorization: 'Bearer t' },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  h.check = 'ok';
  h.owner = null;
  h.issued = [];
  h.authUpdates = [];
  h.profileUpdates = [];
});

describe('POST /api/auth/update-profile', () => {
  it('nuova email senza codice: invia il codice e non cambia l\'email', async () => {
    const res = await POST(req({ name: 'Me', email: 'new@example.it' }));
    const json = await res.json();
    expect(res.status).toBe(202);
    expect(json.requiresEmailCode).toBe(true);
    expect(h.issued).toEqual(['new@example.it']);
    expect(h.authUpdates).toEqual([]);
    expect(h.profileUpdates.every((u) => !('email' in u))).toBe(true);
  });

  it('codice errato: email invariata', async () => {
    h.check = 'invalid';
    const res = await POST(req({ name: 'Me', email: 'new@example.it', code: '000000' }));
    expect(res.status).toBe(401);
    expect(h.authUpdates).toEqual([]);
  });

  it('email di un altro account: 409', async () => {
    h.owner = { id: 'someone-else' };
    const res = await POST(req({ name: 'Me', email: 'taken@example.it', code: '123456' }));
    expect(res.status).toBe(409);
    expect(h.authUpdates).toEqual([]);
  });

  it('codice valido: aggiorna auth e profilo', async () => {
    const res = await POST(req({ name: 'Me', email: 'new@example.it', code: '123456' }));
    expect(res.status).toBe(200);
    expect(h.authUpdates).toEqual([{ email: 'new@example.it', email_confirm: true }]);
    expect(h.profileUpdates.at(-1)).toEqual({ name: 'Me', email: 'new@example.it' });
  });

  it('solo nome: nessun codice richiesto', async () => {
    const res = await POST(req({ name: 'Nuovo', email: 'old@example.it' }));
    expect(res.status).toBe(200);
    expect(h.issued).toEqual([]);
    expect(h.profileUpdates.at(-1)).toEqual({ name: 'Nuovo' });
  });
});
