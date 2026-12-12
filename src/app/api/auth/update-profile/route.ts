import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { supabaseAdmin, getAuthUser } from '../../../../lib/supabase-admin';
import { rateLimit, rateLimitKey } from '../../../../lib/rateLimit';
import { codeErrorMessage, consumeEmailCode, findAuthUserByEmail, issueEmailCode } from '@/lib/room/emailProof';
import { EMAIL_RE } from '@/lib/room/validation';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { allowed, retryAfter } = await rateLimit(rateLimitKey(req, 'update-profile'), 10, 3600_000);
  if (!allowed) {
    return NextResponse.json({ message: `Troppe richieste. Riprova tra ${retryAfter} secondi.` }, { status: 429 });
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ message: 'Non autorizzato' }, { status: 401 });
  }

  const token = authHeader.substring('Bearer '.length);
  const authUser = await getAuthUser(token);
  if (!authUser) {
    return NextResponse.json({ message: 'Token non valido' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const code = typeof body.code === 'string' ? body.code.trim() : '';

  if (!name || !email) {
    return NextResponse.json({ message: 'Nome ed email richiesti' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json({ message: 'Email non valida' }, { status: 400 });
  }
  const currentEmail = (authUser.email || '').toLowerCase();
  const emailChanges = email !== currentEmail;

  try {
    // Unicità sull'account auth (non solo sul profilo)
    const owner = emailChanges ? await findAuthUserByEmail(email) : null;
    if (owner && owner.id !== authUser.id) {
      return NextResponse.json({ message: 'Email già in uso' }, { status: 409 });
    }

    // Cambio email: prima si dimostra di possedere il NUOVO indirizzo con un
    // codice inviato lì. Prima l'email veniva cambiata subito via admin API,
    // e chiunque poteva intestarsi l'indirizzo di un altro (che poi, accedendo
    // con il codice email, finiva nell'account dell'attaccante).
    if (emailChanges && !code) {
      await supabaseAdmin.from('profiles').update({ name }).eq('id', authUser.id);
      await issueEmailCode(email, 'email-change');
      return NextResponse.json(
        {
          requiresEmailCode: true,
          message: `Nome salvato. Ti abbiamo inviato un codice a ${email}: inseriscilo per confermare il nuovo indirizzo.`,
        },
        { status: 202 },
      );
    }
    if (emailChanges) {
      const check = await consumeEmailCode(email, code);
      if (check !== 'ok') {
        const { message, status } = codeErrorMessage(check);
        return NextResponse.json({ message }, { status });
      }
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        email,
        email_confirm: true,
      });
      if (authError) {
        console.error('[update-profile] auth email update:', authError.message);
        return NextResponse.json({ message: 'Email non aggiornata. Riprova.' }, { status: 500 });
      }
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update(emailChanges ? { name, email } : { name })
      .eq('id', authUser.id);

    if (profileError) {
      console.error('[update-profile] profile error:', profileError);
      return NextResponse.json({ message: 'Errore aggiornamento profilo' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Profilo aggiornato' });
  } catch (error) {
    console.error('[update-profile] error:', error);
    return NextResponse.json({ message: 'Errore del server' }, { status: 500 });
  }
}
