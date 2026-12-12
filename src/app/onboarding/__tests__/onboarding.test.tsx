// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import OnboardingPage from '../page';
import { TASKS_BY_FOCUS } from '@/lib/room/onboarding';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn(), replaceState: vi.fn() }),
}));
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt as string} />;
  },
}));
vi.mock('@/lib/auth-token', () => ({
  getAccessToken: async () => 'test-token',
}));
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ user: { email: 'ada@test.it', authMethod: 'otp' }, logout: vi.fn() }),
}));

let onboardingBody: Record<string, unknown> | null = null;
let onboardingCalls = 0;

function mockFetch() {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const u = String(url);
    if (u.includes('/api/room/profile')) {
      return { ok: true, json: async () => ({ profile: { onboarding_completed: false } }) };
    }
    if (u.includes('/api/room/handle')) {
      return { ok: true, json: async () => ({ available: true }) };
    }
    if (u.includes('/api/room/github/profile')) {
      return {
        ok: true,
        json: async () => ({
          profile: { login: 'octocat', name: 'Octo Cat', avatar_url: '', html_url: 'https://github.com/octocat', public_repos: 3, followers: 10 },
        }),
      };
    }
    if (u.includes('/api/room/onboarding')) {
      onboardingCalls += 1;
      onboardingBody = JSON.parse(String(init?.body || '{}'));
      return { ok: true, json: async () => ({ profile: {} }) };
    }
    // geocoding Open-Meteo e altre chiamate: risposta vuota
    return { ok: false, json: async () => ({}) };
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const dots = () => Array.from(screen.getByLabelText('Avanzamento onboarding').querySelectorAll('span'));
const currentDot = () => screen.getByLabelText('Avanzamento onboarding').querySelector('[aria-current="step"]');

async function fillProfile() {
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ada Lovelace' } });
  fireEvent.change(screen.getByLabelText('Handle (min 3)'), { target: { value: 'adalov' } });
  fireEvent.change(screen.getByLabelText('Data di nascita (16+ anni)'), { target: { value: '1995-04-01' } });
  fireEvent.change(screen.getByLabelText(/Dove ti trovi/), { target: { value: 'Milano' } });
  fireEvent.change(screen.getByLabelText(/Su di te/), { target: { value: 'Costruisco prodotti per founder.' } });
  // la verifica del handle è debounced: aspetta che sia "Disponibile"
  await waitFor(() => expect(screen.getByText('Disponibile')).toBeTruthy(), { timeout: 3000 });
  fireEvent.click(screen.getByRole('button', { name: /Continua/ }));
}

beforeEach(() => {
  push.mockClear();
  onboardingBody = null;
  onboardingCalls = 0;
  mockFetch();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('onboarding — pallini di avanzamento', () => {
  it('un pallino per pagina e quello chiaro segna lo step corrente', async () => {
    render(<OnboardingPage />);

    await waitFor(() => expect(screen.getByText(/Step 1 di/)).toBeTruthy());
    expect(dots()).toHaveLength(7);
    expect(currentDot()).toBe(dots()[0]);

    await fillProfile();

    // dopo il profilo si è allo step 2 (Startup)
    await waitFor(() => expect(screen.getByText(/Step 2 di/)).toBeTruthy());
    expect(currentDot()).toBe(dots()[1]);
  });
});

describe('onboarding — flusso completo', () => {
  it('profilo → startup → github → situazione → focus → prime task → streak', async () => {
    render(<OnboardingPage />);
    await waitFor(() => expect(screen.getByText(/Step 1 di/)).toBeTruthy());

    // 1. Profilo
    await fillProfile();

    // 2. Startup
    await waitFor(() => expect(screen.getByLabelText('Dominio')).toBeTruthy());
    fireEvent.change(screen.getByLabelText('Dominio'), { target: { value: 'esempio.com' } });
    await waitFor(() => expect((screen.getByLabelText('Nome startup') as HTMLInputElement).value).toBe('Esempio'));
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // 3. GitHub
    await waitFor(() => expect(screen.getByLabelText(/Username GitHub/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText(/Username GitHub/), { target: { value: 'octocat' } });
    fireEvent.click(screen.getByRole('button', { name: /Connetti/ }));
    await waitFor(() => expect(screen.getByText('Connesso')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // 4. Situazione: stato della startup + skills nella stessa pagina
    await waitFor(() => expect(screen.getByText(/Dove sei con la startup/)).toBeTruthy());
    expect(screen.getByLabelText(/Devo pubblicarla/)).toBeTruthy();
    expect(screen.getByLabelText(/Devo marketizzarla/)).toBeTruthy();
    expect(screen.getByText(/Le tue skill/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText(/Devo pubblicarla/));
    fireEvent.click(screen.getByRole('button', { name: 'React' }));
    expect(screen.getByRole('button', { name: 'React' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // 5. Focus principale
    await waitFor(() => expect(screen.getByText(/Qual è il tuo focus principale/)).toBeTruthy());
    fireEvent.click(screen.getByLabelText(/Crescere/));
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // 6. Prime task già impostate + bottone con il numero
    await waitFor(() => expect(screen.getByText(/Step 6 di/)).toBeTruthy());
    // le task seguono il focus scelto (Crescere)
    TASKS_BY_FOCUS.growth.forEach((t, i) => {
      expect((screen.getByLabelText(`Task ${i + 1}`) as HTMLInputElement).value).toBe(t);
    });
    const cta = screen.getByRole('button', { name: /Inizia con queste 3 task/ });
    expect(cta).toBeTruthy();

    // "Inizia con queste N task" salva e porta alla pagina della streak
    fireEvent.click(cta);
    await waitFor(() => expect(screen.getByText(/La tua streak parte oggi/)).toBeTruthy());
    expect(screen.getByText(/Step 7 di/)).toBeTruthy();

    // la pagina della streak: 7 giorni, fuoco animato, copy
    const days = screen.getByLabelText('Streak dei prossimi 7 giorni');
    expect(days.querySelectorAll('li')).toHaveLength(7);
    for (const d of ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7']) {
      expect(days.textContent).toContain(d);
    }
    expect(days.querySelector('[aria-current="step"]')?.textContent).toContain('G1');
    expect(document.querySelectorAll('.flame-anim').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.flame-anim-inner').length).toBeGreaterThan(0);
    expect(screen.getByText(/Completa un task per far contare la giornata/)).toBeTruthy();
    expect(screen.getByText(/Fai lo standup ogni mattina/)).toBeTruthy();

    // l'ultimo bottone entra nella Room
    fireEvent.click(screen.getByRole('button', { name: /Entra nella Room/ }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/room/planner'));

    // il payload inviato al server
    expect(onboardingBody).toMatchObject({
      situation: 'Solo founder full-time',
      startup_status: 'publish',
      goals: 'growth',
      skills: ['React'],
      goal_title: 'Esempio: crescere',
    });
    expect((onboardingBody as { tasks: string[] }).tasks).toHaveLength(3);
    // salvato una sola volta: la pagina streak non rilancia il submit
    expect(onboardingCalls).toBe(1);
  });

  it('senza startup e senza GitHub: le prime task ci sono lo stesso', async () => {
    render(<OnboardingPage />);
    await waitFor(() => expect(screen.getByText(/Step 1 di/)).toBeTruthy());

    await fillProfile();

    // Startup: nessun dominio inserito
    await waitFor(() => expect(screen.getByLabelText('Dominio')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // GitHub facoltativo: campo vuoto = "Salta per ora"
    await waitFor(() => expect(screen.getByLabelText(/Username GitHub/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Salta per ora/ }));

    // Situazione
    await waitFor(() => expect(screen.getByText(/Dove sei con la startup/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // Focus
    await waitFor(() => expect(screen.getByText(/Qual è il tuo focus principale/)).toBeTruthy());
    fireEvent.click(screen.getByLabelText(/Vendere/));
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));

    // Prime task generate dal focus, senza campo obiettivo (non c'è startup)
    await waitFor(() => expect(screen.getByText(/Step 6 di/)).toBeTruthy());
    expect((screen.getByLabelText('Task 1') as HTMLInputElement).value).toBe(TASKS_BY_FOCUS.sales[0]);
    expect(screen.queryByLabelText('Primo obiettivo')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Inizia con queste 3 task/ }));

    // Streak, poi dentro la Room
    await waitFor(() => expect(screen.getByText(/La tua streak parte oggi/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Entra nella Room/ }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/room/planner'));
    expect(onboardingBody).toMatchObject({ goals: 'sales', github_username: '', goal_title: '', startups: [] });
    expect((onboardingBody as { tasks: string[] }).tasks).toEqual([...TASKS_BY_FOCUS.sales]);
    expect(onboardingCalls).toBe(1);
  });

  it('GitHub scritto ma non verificato: chiede di premere Connetti', async () => {
    render(<OnboardingPage />);
    await waitFor(() => expect(screen.getByText(/Step 1 di/)).toBeTruthy());
    await fillProfile();
    await waitFor(() => expect(screen.getByLabelText('Dominio')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Continua/ }));
    await waitFor(() => expect(screen.getByLabelText(/Username GitHub/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText(/Username GitHub/), { target: { value: 'octocat' } });
    fireEvent.click(screen.getByRole('button', { name: /^Continua/ }));
    await waitFor(() => expect(screen.getByText(/Premi Connetti per verificare/)).toBeTruthy());
  });
});
