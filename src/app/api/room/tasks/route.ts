import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireUser, ownStartup, unauthorized } from '@/lib/room/api';
import { cleanStr, PRIORITIES, validDate } from '@/lib/room/m2';

export const runtime = 'nodejs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const { user } = await requireUser(req);
  if (!user) return unauthorized();
  const sp = new URL(req.url).searchParams;
  const startupId = sp.get('startup_id');
  // Task senza startup: da sole (`unassigned=1`) o insieme a quelle della
  // startup (`include_unassigned=1`), così "Oggi" mostra tutto il da fare.
  const unassigned = sp.get('unassigned') === '1';
  const withUnassigned = sp.get('include_unassigned') === '1';
  let q = supabaseAdmin.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: true });
  if (startupId) {
    if (!UUID_RE.test(startupId) || !(await ownStartup(user.id, startupId))) {
      return NextResponse.json({ message: 'Startup non trovata' }, { status: 404 });
    }
    q = withUnassigned ? q.or(`startup_id.eq.${startupId},startup_id.is.null`) : q.eq('startup_id', startupId);
  } else if (unassigned) {
    q = q.is('startup_id', null);
  }
  const { data } = await q;
  return NextResponse.json({ tasks: data || [] });
}

export async function POST(req: NextRequest) {
  const { user } = await requireUser(req);
  if (!user) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const title = cleanStr(body.title, 200);
  // La startup è facoltativa: senza, la task resta dell'utente ("in arrivo").
  const startupId = typeof body.startup_id === 'string' && body.startup_id ? body.startup_id : null;
  if (!title) return NextResponse.json({ message: 'Titolo richiesto' }, { status: 400 });
  if (startupId && !(await ownStartup(user.id, startupId))) return NextResponse.json({ message: 'Startup non trovata' }, { status: 404 });

  const priority = (PRIORITIES as readonly string[]).includes(String(body.priority)) ? body.priority : 'med';
  const due = body.due_date == null || body.due_date === '' ? null : body.due_date;
  if (due && !validDate(due)) return NextResponse.json({ message: 'Scadenza non valida' }, { status: 400 });

  const { data, error: ins } = await supabaseAdmin.from('tasks').insert({
    user_id: user.id, startup_id: startupId, title, priority, due_date: due,
  }).select().single();
  if (ins) return NextResponse.json({ message: 'Errore creazione task' }, { status: 500 });
  return NextResponse.json({ task: data }, { status: 201 });
}
