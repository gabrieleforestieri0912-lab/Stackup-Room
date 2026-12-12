// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useState } from 'react';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import JoinBar, { LockedPreview, type SubscriptionState } from '../Paywall';

vi.mock('@/lib/auth-token', () => ({ roomAuthHeaders: async () => ({ Authorization: 'Bearer t' }) }));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function Bar({ state, initialPlan }: { state: SubscriptionState; initialPlan?: string }) {
  const [open, setOpen] = useState(false);
  return <JoinBar state={state} onRetry={() => undefined} initialPlan={initialPlan} open={open} onOpenChange={setOpen} />;
}

const stubCheckout = () => {
  const assign = vi.fn();
  vi.stubGlobal('location', { ...window.location, assign });
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ url: 'https://checkout.stripe.com/x' }) }));
  vi.stubGlobal('fetch', fetchMock);
  return { assign, fetchMock };
};

describe('LockedPreview', () => {
  it("l'anteprima è sfocata, non interattiva e fuori dall'albero accessibile", () => {
    render(<LockedPreview caption="I founder si scrivono qui"><button>Contenuto</button></LockedPreview>);
    const preview = screen.getByText('Contenuto').parentElement!;
    expect(preview.getAttribute('aria-hidden')).toBe('true');
    expect(preview.hasAttribute('inert')).toBe(true);
    expect(preview.className).toMatch(/blur-/);
    expect(screen.queryByRole('button', { name: 'Contenuto' })).toBeNull();
    expect(screen.getByText('Solo abbonati')).toBeTruthy();
    expect(screen.getByText("Anteprima d'esempio")).toBeTruthy();
  });

  it('con dati veri non mostra l’etichetta di esempio', () => {
    render(<LockedPreview caption="x" sample={false}><p>reale</p></LockedPreview>);
    expect(screen.queryByText("Anteprima d'esempio")).toBeNull();
  });
});

describe('JoinBar', () => {
  it('un solo piano: "Abbonati" porta subito a Stripe', async () => {
    const { assign } = stubCheckout();
    render(<Bar state={{ active: false, available: true, status: null, can_manage: false, plans: ['annuale'] }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abbonati' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/x'));
  });

  it('più piani: apre la scelta, parte dal piano della landing e lo invia', async () => {
    const { assign, fetchMock } = stubCheckout();
    render(<Bar state={{ active: false, available: true, status: null, can_manage: false, plans: ['annuale', '6mesi', '3mesi'] }} initialPlan="6mesi" />);
    fireEvent.click(screen.getByRole('button', { name: 'Abbonati' }));
    expect(screen.getByRole('radio', { name: '6 mesi' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('radio', { name: '3 mesi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continua con 3 mesi' }));
    await waitFor(() => expect(assign).toHaveBeenCalled());
    const init = (fetchMock.mock.calls[0] as unknown[])[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toEqual({ plan: '3mesi' });
  });

  it('senza prezzi configurati: niente pagamento, solo i prezzi', () => {
    render(<Bar state={{ active: false, available: false, status: null, can_manage: false }} />);
    expect(screen.queryByRole('button', { name: 'Abbonati' })).toBeNull();
    expect(screen.getByText('Gli abbonamenti apriranno a breve')).toBeTruthy();
  });

  it('pagamento fallito: invita ad aggiornare il metodo', () => {
    render(<Bar state={{ active: false, available: true, status: 'past_due', can_manage: true }} />);
    expect(screen.getByText('Pagamento non riuscito')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Aggiorna' })).toBeTruthy();
  });
});
