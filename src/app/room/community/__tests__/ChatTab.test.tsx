// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react';
import ChatTab, { isGrouped, dayLabel, mentionsMe, type Msg } from '../ChatTab';

vi.mock('@/lib/auth-token', () => ({ roomAuthHeaders: async () => ({ Authorization: 'Bearer t' }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'me', name: 'Ada', handle: 'ada' } }) }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    channel: () => {
      const chan = { on: () => chan, subscribe: () => chan, presenceState: () => ({}), track: () => undefined };
      return chan;
    },
    removeChannel: () => undefined,
  },
}));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const base = (over: Partial<Msg> = {}): Msg => ({
  id: 'm1', body: 'ciao room', gif_url: null, audio_path: null, audio_seconds: null,
  created_at: new Date().toISOString(), author: '@bruno', mine: false, reactions: [],
  reply_to: null, edited_at: null, reply: null, ...over,
});

let calls: Array<{ url: string; method: string; body?: string }> = [];
let messages: Msg[] = [];

beforeEach(() => {
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method || 'GET', body: init?.body as string | undefined });
    // Come il server: una reazione salvata compare nella lettura successiva.
    if (init?.method === 'POST' && url.startsWith('/api/room/chat/')) {
      const emoji = JSON.parse(String(init.body)).emoji as string;
      messages = messages.map((m) => ({
        ...m,
        reactions: m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r)),
      }));
    }
    return { ok: true, json: async () => ({ messages }) };
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('helper della chat', () => {
  it('raggruppa i messaggi dello stesso autore entro 5 minuti', () => {
    const a = base({ created_at: '2026-12-12T10:00:00Z' });
    expect(isGrouped(a, base({ id: 'm2', created_at: '2026-12-12T10:04:00Z' }))).toBe(true);
    expect(isGrouped(a, base({ id: 'm2', created_at: '2026-12-12T10:06:00Z' }))).toBe(false);
    expect(isGrouped(a, base({ id: 'm2', author: '@carla', created_at: '2026-12-12T10:01:00Z' }))).toBe(false);
  });
  it('etichette dei giorni', () => {
    const now = new Date('2026-12-12T12:00:00');
    expect(dayLabel(new Date('2026-12-12T08:00:00'), now)).toBe('Oggi');
    expect(dayLabel(new Date('2026-12-11T08:00:00'), now)).toBe('Ieri');
  });
  it('riconosce le menzioni a me', () => {
    expect(mentionsMe('ehi @ada guarda qui', 'ada')).toBe(true);
    expect(mentionsMe('ehi @adalov', 'ada')).toBe(false);
  });
});

describe('ChatTab', () => {
  it('mostra le reazioni e le aggiorna al click (toggle)', async () => {
    messages = [base({ reactions: [{ emoji: '🔥', count: 2, mine: false }] })];
    render(<ChatTab />);
    const pill = await screen.findByRole('button', { name: /🔥 2/ });
    fireEvent.click(pill);
    await waitFor(() => expect(calls.some((c) => c.url === '/api/room/chat/m1' && c.method === 'POST' && c.body?.includes('🔥'))).toBe(true));
    expect(screen.getByRole('button', { name: /🔥 3/ })).toBeTruthy();
  });

  it('elimina con conferma dentro la pagina, senza window.confirm', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm');
    messages = [base({ mine: true, author: '@ada' })];
    render(<ChatTab />);
    fireEvent.click(await screen.findByRole('button', { name: 'Elimina messaggio' }));
    expect(screen.getByRole('alertdialog', { name: 'Conferma eliminazione' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Elimina' }));
    await waitFor(() => expect(calls.some((c) => c.url === '/api/room/chat/m1' && c.method === 'DELETE')).toBe(true));
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('chat vuota: benvenuto nel canale', async () => {
    messages = [];
    render(<ChatTab />);
    expect(await screen.findByText('Benvenuto in #generale')).toBeTruthy();
  });

  it('non mostra GIF da host non ammessi', async () => {
    messages = [base({ body: '', gif_url: 'https://tracker.example.com/pixel.gif' })];
    render(<ChatTab />);
    await screen.findByText('@bruno');
    expect(screen.queryByAltText('GIF')).toBeNull();
  });
});
