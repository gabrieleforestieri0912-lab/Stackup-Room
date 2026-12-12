// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import ForumTab from '../ForumTab';

vi.mock('@/lib/auth-token', () => ({
  roomAuthHeaders: async () => ({ Authorization: 'Bearer test-token' }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const stubTopics = (topics: unknown[], ok = true) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok, json: async () => ({ topics }) })));

// Regressione: al primo caricamento la rotella restava accesa per sempre.
describe('ForumTab (Stanze)', () => {
  it('senza topic mostra lo stato vuoto, non la rotella', async () => {
    stubTopics([]);
    render(<ForumTab />);
    await waitFor(() => expect(screen.getByText('Nessun topic. Aprine uno qui sopra')).toBeTruthy());
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('mostra i topic restituiti dal server', async () => {
    stubTopics([{ id: 't1', title: 'Primo topic', body: '', tag: 'discussione', created_at: new Date().toISOString(), author: '@ada', mine: false, replies: 2 }]);
    render(<ForumTab />);
    await waitFor(() => expect(screen.getByText('Primo topic')).toBeTruthy());
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('se il server risponde errore spegne comunque il caricamento', async () => {
    stubTopics([], false);
    render(<ForumTab />);
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
  });
});
