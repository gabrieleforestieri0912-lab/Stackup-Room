import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { supabaseAdmin, freshAuthClient } from '../../../../lib/supabase-admin';
import { rateLimit, rateLimitKey } from '../../../../lib/rateLimit';
import { codeErrorMessage, consumeEmailCode, findAuthUserByEmail, issueEmailCode } from '@/lib/room/emailProof';
import { EMAIL_RE } from '@/lib/room/validation';

export const runtime = 'nodejs';

// Registrazione in due passi, così nessun account nasce su un indirizzo che
// chi si registra non possiede (prima `email_confirm: true` permetteva di
// pre-registrare l'email di un altro e ritrovarsi poi nel suo account):
//   1. { name, email, password }        -> invia un codice all'indirizzo
//   2. { name, email, password, code }  -> verifica il codice e crea l'account
// La password non viene salvata da nessuna parte prima del passo 2.
export async function POST(req: NextRequest) {
  const { allowed, retryAfter } = await rateLimit(rateLimitKey(req, 'register'), 5, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: `Troppe richieste. Riprova tra ${retryAfter} secondi.` },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const code = typeof body.code === 'string' ? body.code.trim() : '';

  if (!name || !email || !password) {
    return NextResponse.json({ message: 'Nome, email e password richiesti' }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ message: 'La password deve essere di almeno 8 caratteri' }, { status: 400 });
  }
  const emailLower = email.toLowerCase();
  if (!EMAIL_RE.test(emailLower) || emailLower.length > 320) {
    return NextResponse.json({ message: 'Email non valida' }, { status: 400 });
  }

  // Passo 1: solo invio del codice. Stessa risposta che l'account esista o no,
  // per non rivelare quali email sono registrate.
  if (!code) {
    const perEmail = await rateLimit(rateLimitKey(req, `register-code:${emailLower}`), 3, 60_000);
    if (!perEmail.allowed) {
      return NextResponse.json({ message: `Troppe richieste. Riprova tra ${perEmail.retryAfter} secondi.` }, { status: 429 });
    }
    try {
      await issueEmailCode(emailLower, 'register');
    } catch (error) {
      console.error('[register] invio codice:', error);
      return NextResponse.json({ message: 'Errore invio codice' }, { status: 500 });
    }
    return NextResponse.json({
      requiresEmailConfirmation: true,
      message: 'Ti abbiamo inviato un codice. Inseriscilo per completare la registrazione.',
    });
  }
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ message: 'Codice non valido' }, { status: 400 });
  }

  try {
    const check = await consumeEmailCode(emailLower, code);
    if (check !== 'ok') {
      const { message, status } = codeErrorMessage(check);
      return NextResponse.json({ message }, { status });
    }
    // Chi ha il codice possiede l'indirizzo: solo a lui si può dire che
    // l'account esiste già. L'account esistente non viene toccato.
    if (await findAuthUserByEmail(emailLower)) {
      return NextResponse.json(
        { message: 'Esiste già un account con questa email. Accedi con il codice email.' },
        { status: 409 },
      );
    }

    const { data: signUpData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
      email: emailLower,
      password,
      email_confirm: true,
      user_metadata: { name },
    });

    if (signUpError || !signUpData?.user) {
      // Il dettaglio di Supabase resta nei log.
      console.error('[register] createUser error:', signUpError?.message || 'user missing');
      return NextResponse.json(
        { message: 'Errore durante la registrazione. Riprova.' },
        { status: 400 },
      );
    }

    const userId = signUpData.user.id;

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: userId,
        email: emailLower,
        name,
        avatar: null,
        auth_method: 'local',
      })
      .select()
      .single();

    if (profileError) {
      console.error('[register] profile creation error:', profileError);
      return NextResponse.json({ message: 'Errore creazione profilo' }, { status: 500 });
    }

    // Crea una sessione immediata: l'email è stata appena verificata con il codice.
    const { data: sessionData, error: sessionError } = await freshAuthClient().auth.signInWithPassword({
      email: emailLower,
      password,
    });

    if (sessionError) {
      console.warn('[register] signInWithPassword error (non bloccante):', sessionError);
    }

    const token = sessionData?.session?.access_token ?? '';
    const refreshToken = sessionData?.session?.refresh_token ?? '';

    return NextResponse.json({
      user: {
        _id: profile.id,
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar || undefined,
        authMethod: profile.auth_method,
        handle: profile.handle || null,
        onboardingCompleted: Boolean(profile.onboarding_completed),
        enrolledCourses: [] as string[],
        certificates: [] as { courseId: string; certificateId: string; completedAt: string }[],
        studyStreak: 0,
        studyHours: 0,
        exp: 0,
        createdAt: profile.created_at,
      },
      token,
      refreshToken,
      requiresEmailConfirmation: false,
    });
  } catch (error) {
    console.error('[register] error:', error);
    return NextResponse.json({ message: 'Errore del server' }, { status: 500 });
  }
}
