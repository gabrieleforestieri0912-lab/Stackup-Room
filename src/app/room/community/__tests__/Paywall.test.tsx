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

describe('Paywall con più piani', () => {
  it('parte dal piano scelto sulla landing e lo invia al checkout', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ url: 'https://checkout.stripe.com/y' }) }));
    vi.stubGlobal('fetch', fetchMock);
    render(<Paywall state={{ active: false, available: true, status: null, can_manage: false, plans: ['annuale', '6mesi', '3mesi'] }} onRetry={() => undefined} initialPlan="6mesi" />);
    expect(screen.getByRole('radio', { name: '6 mesi' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('radio', { name: '3 mesi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Abbonati alla Room' }));
    await waitFor(() => expect(assign).toHaveBeenCalled());
    const body = JSON.parse(String((fetchMock.mock.calls[0] as unknown[])[1] && ((fetchMock.mock.calls[0] as unknown[])[1] as RequestInit).body));
    expect(body).toEqual({ plan: '3mesi' });
  });
});

describe('patina sfocata sui contenuti premium', () => {
  it("l'anteprima è sfocata, non interattiva e fuori dall'albero accessibile", () => {
    render(
      <Paywall state={{ active: false, available: true, status: null, can_manage: false }} onRetry={() => undefined} section="ranks">
        <button>Contenuto premium</button>
      </Paywall>,
    );
    const preview = screen.getByText('Contenuto premium').parentElement!;
    expect(preview.getAttribute('aria-hidden')).toBe('true');
    expect(preview.hasAttribute('inert')).toBe(true);
    expect(preview.className).toMatch(/blur-/);
    expect(screen.queryByRole('button', { name: 'Contenuto premium' })).toBeNull();
    expect(screen.getByText("Anteprima d'esempio")).toBeTruthy();
  });

  it('il testo della card cambia con la sezione', () => {
    render(<Paywall state={{ active: false, available: false, status: null, can_manage: false }} onRetry={() => undefined} section="eventi" />);
    expect(screen.getByRole('heading', { name: 'Gli eventi sono per gli abbonati' })).toBeTruthy();
  });

  it('pagamento fallito: invita ad aggiornare il metodo di pagamento', () => {
    render(<Paywall state={{ active: false, available: true, status: 'past_due', can_manage: true }} onRetry={() => undefined} section="chat" />);
    expect(screen.getByRole('heading', { name: 'Pagamento non riuscito' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Aggiorna il pagamento' })).toBeTruthy();
  });
});
