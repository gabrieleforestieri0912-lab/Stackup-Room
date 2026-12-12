// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import Paywall from '../Paywall';

vi.mock('@/lib/auth-token', () => ({ roomAuthHeaders: async () => ({ Authorization: 'Bearer t' }) }));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('Paywall', () => {
  it('con abbonamenti attivi avvia il checkout e porta a Stripe', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ url: 'https://checkout.stripe.com/x' }) })));
    render(<Paywall state={{ active: false, available: true, status: null, can_manage: false }} onRetry={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abbonati alla Room' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/x'));
  });

  it('senza prezzo configurato non mostra il pulsante', () => {
    render(<Paywall state={{ active: false, available: false, status: null, can_manage: false }} onRetry={() => undefined} />);
    expect(screen.queryByRole('button', { name: 'Abbonati alla Room' })).toBeNull();
    expect(screen.getByText('Gli abbonamenti apriranno a breve.')).toBeTruthy();
  });
});
