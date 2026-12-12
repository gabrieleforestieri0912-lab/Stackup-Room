import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { freshAuthClient, supabaseAdmin } from '@/lib/supabase-admin';

// Un signIn/verifyOtp sul client service-role gli lascia in memoria la sessione
// dell'utente: da lì in poi tutte le query dell'istanza girano con quel JWT.
// Questi flussi devono passare da `freshAuthClient()`.
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe('client service-role senza sessione utente', () => {
  it('nessuna route crea una sessione su supabaseAdmin', () => {
    const root = path.resolve(import.meta.dirname, '../../../app/api');
    const offenders = walk(root)
      .filter((f) => f.endsWith('.ts') && !f.includes('__tests__'))
      .filter((f) => /supabaseAdmin\.auth\.(signInWithPassword|verifyOtp|signInWithOtp|setSession)\(/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('freshAuthClient restituisce un client nuovo a ogni chiamata', () => {
    const a = freshAuthClient();
    const b = freshAuthClient();
    expect(a).not.toBe(b);
    expect(a).not.toBe(supabaseAdmin);
  });
});
