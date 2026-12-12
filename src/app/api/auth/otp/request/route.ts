import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { rateLimit, rateLimitKey } from '@/lib/rateLimit';
import { EMAIL_RE } from '@/lib/room/validation';
import { issueEmailCode } from '@/lib/room/emailProof';

export const runtime = 'nodejs';

// Richiede un codice OTP via email (passwordless). Rate limit 5/min per IP+email.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json({ message: 'Email non valida' }, { status: 400 });
  }

  const { allowed, retryAfter } = await rateLimit(rateLimitKey(req, `otp:${email}`), 5, 60_000);
  if (!allowed) {
    return NextResponse.json({ message: `Troppe richieste. Riprova tra ${retryAfter} secondi.` }, { status: 429 });
  }

  try {
    await issueEmailCode(email, 'login');
    return NextResponse.json({ message: 'Codice inviato. Controlla la tua email.' });
  } catch (e) {
    console.error('[otp/request] error:', e);
    return NextResponse.json({ message: 'Errore invio codice' }, { status: 500 });
  }
}
