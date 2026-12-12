import { describe, it, expect } from 'vitest';
import { isMissingFunction } from '@/lib/room/coach';

// Il coach deve funzionare anche prima che la migrazione 016 sia applicata.
describe('isMissingFunction', () => {
  it('riconosce la funzione RPC mancante', () => {
    expect(isMissingFunction({ code: 'PGRST202', message: 'Could not find the function public.reserve_ai_message' })).toBe(true);
    expect(isMissingFunction({ code: '42883', message: 'function does not exist' })).toBe(true);
  });
  it('non scambia altri errori per una funzione mancante (resta fail-closed)', () => {
    expect(isMissingFunction({ code: '57014', message: 'canceling statement due to statement timeout' })).toBe(false);
    expect(isMissingFunction({ code: 'PGRST301', message: 'JWT expired' })).toBe(false);
  });
});
