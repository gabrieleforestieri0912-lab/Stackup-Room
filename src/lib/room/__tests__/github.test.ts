import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGithubProfile, ghGet } from '@/lib/room/github';

// Un GITHUB_TOKEN scaduto non deve bloccare l'onboarding: GitHub risponde 401
// anche alle risorse pubbliche, quindi si riprova senza token.
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('ghGet', () => {
  const calls: Array<{ url: string; auth: string | undefined }> = [];

  beforeEach(() => {
    calls.length = 0;
    vi.stubEnv('GITHUB_TOKEN', 'token-scaduto');
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization;
      calls.push({ url, auth });
      if (auth) return json(401, { message: 'Bad credentials' });
      if (url.endsWith('/repos?per_page=6&sort=updated')) return json(200, []);
      return json(200, { login: 'octocat', avatar_url: 'https://x/a.png', public_repos: 8 });
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('con token rifiutato (401) riprova senza token', async () => {
    const res = await ghGet('https://api.github.com/users/octocat');
    expect(res.status).toBe(200);
    expect(calls.map((c) => Boolean(c.auth))).toEqual([true, false]);
  });

  it("l'anteprima profilo funziona anche con token scaduto", async () => {
    const p = await fetchGithubProfile('octocat');
    expect(p.profile.login).toBe('octocat');
    expect(p.profile.public_repos).toBe(8);
  });

  it('senza token non fa una seconda richiesta', async () => {
    vi.stubEnv('GITHUB_TOKEN', '');
    const res = await ghGet('https://api.github.com/users/octocat');
    expect(res.status).toBe(200);
    expect(calls).toHaveLength(1);
  });

  it('un 404 resta "utente non trovato"', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(404, { message: 'Not Found' })));
    await expect(fetchGithubProfile('nessuno-xyz')).rejects.toThrow('Utente GitHub non trovato');
  });
});
