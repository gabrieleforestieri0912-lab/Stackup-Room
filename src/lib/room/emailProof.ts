import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateOtp, hashOtp, sendOtpEmail, type OtpPurpose } from '@/lib/room/otp';

// Prova di possesso di un indirizzo email tramite codice a 6 cifre.
// Usata dal login OTP, dalla registrazione e dal cambio email: nessun account
// viene creato o collegato a un indirizzo finché chi lo usa non dimostra di
// leggerne la posta.

const TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

/** Invalida i codici precedenti dell'indirizzo, ne crea uno nuovo e lo invia. */
export async function issueEmailCode(email: string, purpose: OtpPurpose = 'login'): Promise<void> {
  await supabaseAdmin
    .from('otp_codes')
    .update({ consumed_at: new Date().toISOString() })
    .eq('email', email)
    .is('consumed_at', null);

  const code = generateOtp();
  const { error } = await supabaseAdmin.from('otp_codes').insert({
    email,
    code_hash: hashOtp(code, email),
    expires_at: new Date(Date.now() + TTL_MS).toISOString(),
  });
  if (error) throw error;
  await sendOtpEmail(email, code, purpose);
}

export type CodeCheck = 'ok' | 'expired' | 'too_many' | 'invalid';

/** Verifica e consuma il codice più recente dell'indirizzo. */
export async function consumeEmailCode(email: string, code: string): Promise<CodeCheck> {
  const { data: row } = await supabaseAdmin
    .from('otp_codes')
    .select('*')
    .eq('email', email)
    .is('consumed_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!row || new Date(row.expires_at).getTime() < Date.now()) return 'expired';
  if ((row.attempts || 0) >= MAX_ATTEMPTS) return 'too_many';
  if (row.code_hash !== hashOtp(code, email)) {
    await supabaseAdmin.from('otp_codes').update({ attempts: (row.attempts || 0) + 1 }).eq('id', row.id);
    return 'invalid';
  }
  await supabaseAdmin.from('otp_codes').update({ consumed_at: new Date().toISOString() }).eq('id', row.id);
  return 'ok';
}

/** Risposta HTTP standard per un codice non accettato. */
export function codeErrorMessage(check: Exclude<CodeCheck, 'ok'>): { message: string; status: number } {
  if (check === 'expired') return { message: 'Codice scaduto. Richiedine uno nuovo.', status: 401 };
  if (check === 'too_many') return { message: 'Troppi tentativi. Richiedi un nuovo codice.', status: 429 };
  return { message: 'Codice non valido', status: 401 };
}

/**
 * Cerca l'utente auth per email (match esatto, email salvate in minuscolo).
 *
 * Niente `ilike`: `_` e `%` sono wildcard, quindi `j_smith@x.it` trovava anche
 * `j.smith@x.it` e il login OTP restituiva il profilo di un altro utente.
 * `admin.listUsers()` restituisce 50 utenti per pagina: si guarda prima nel
 * profilo (indicizzato per email) e solo come fallback si scorrono le pagine.
 */
export async function findAuthUserByEmail(email: string): Promise<{ id: string } | null> {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle();
  if (profile?.id) {
    const { data } = await supabaseAdmin.auth.admin.getUserById(profile.id as string);
    if (data?.user) return { id: data.user.id };
  }
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data?.users?.length) break;
    const found = data.users.find((u) => u.email?.toLowerCase() === email);
    if (found) return { id: found.id };
    if (data.users.length < 1000) break;
  }
  return null;
}
