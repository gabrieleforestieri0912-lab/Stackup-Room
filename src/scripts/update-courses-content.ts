// Allinea corsi, sezioni ed esercizi del database ai file del repo.
//
//   npx tsx src/scripts/update-courses-content.ts                 prova a secco (sola lettura)
//   npx tsx src/scripts/update-courses-content.ts --apply --confirm=<ref progetto>
//   opzioni: --env=<file .env>  --report=<file.json>  --only=<slug>
//
// Cosa fa: aggiorna i testi della tabella `courses` (descrizioni, durata,
// livello, obiettivi, requisiti, docente) e inserisce o aggiorna sezioni ed
// esercizi riconoscendoli dal titolo. Non cancella niente e si può rilanciare:
// la seconda volta non trova più differenze.

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import contents from '../data/course-content';
import PREVIEW from '../data/coursesPreviewData';
import { planCourse, summarize, type CoursePlan, type ExistingSection, type Row } from '../lib/courseSync';

const args = new Map(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.join('=') || 'true'] as const;
  }),
);
const apply = args.get('apply') === 'true';
dotenv.config({ path: path.resolve(process.cwd(), args.get('env') ?? '.env') });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Mancano NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}
const projectRef = new URL(url).hostname.split('.')[0];
if (apply && args.get('confirm') !== projectRef) {
  console.error(`Per scrivere serve --confirm=${projectRef} (il progetto a cui punta l'env).`);
  process.exit(1);
}
const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

const SECTION_COLS = 'id,title,description,content,duration,objective,checkpoint_title,checkpoint_description,docs_links,troubleshooting,"order"';
const EXERCISE_COLS =
  'id,section_id,title,description,type,difficulty,points,why,how,instructions,common_errors,checkpoint,is_checkpoint,starter_code,solution,test_cases,hints,"order"';
const COURSE_COLS = 'id,slug,description,long_description,duration,level,learning_objectives,prerequisites,instructor_name,instructor_bio';

function fail(what: string, error: { message: string } | null): never {
  console.error(`✗ ${what}: ${error?.message ?? 'errore sconosciuto'}`);
  process.exit(1);
}

async function loadPlan(slug: string): Promise<CoursePlan | null> {
  const content = contents.find((c) => c.slug === slug)!;
  const { data: course, error } = await sb.from('courses').select(COURSE_COLS).eq('slug', slug).maybeSingle();
  if (error) fail(`lettura corso ${slug}`, error);
  if (!course) {
    console.warn(`! ${slug}: corso non presente nel database, saltato`);
    return null;
  }
  const { data: sections, error: se } = await sb.from('sections').select(SECTION_COLS).eq('course_id', course.id);
  if (se) fail(`lettura sezioni ${slug}`, se);
  const ids = (sections ?? []).map((s) => s.id as string);
  const { data: exercises, error: ee } = ids.length
    ? await sb.from('exercises').select(EXERCISE_COLS).in('section_id', ids)
    : { data: [], error: null };
  if (ee) fail(`lettura esercizi ${slug}`, ee);
  const existing: ExistingSection[] = (sections ?? []).map((s) => ({
    ...(s as Row),
    id: s.id as string,
    title: s.title as string,
    exercises: (exercises ?? []).filter((e) => e.section_id === s.id) as ExistingSection['exercises'],
  }));
  const p = PREVIEW[slug];
  const copy = p
    ? {
        shortDesc: p.shortDesc,
        longDescription: p.longDescription,
        duration: p.duration,
        level: p.level,
        objectives: p.objectives,
        requirements: p.requirements,
        instructor: { name: p.instructor.name, role: p.instructor.role },
      }
    : undefined;
  if (!copy) console.warn(`! ${slug}: nessun testo in coursesPreviewData, testi del corso invariati`);
  return planCourse(content, course.id as string, course as Row, copy, existing);
}

async function applyPlan(p: CoursePlan) {
  if (Object.keys(p.coursePatch).length > 0) {
    const { error } = await sb.from('courses').update(p.coursePatch).eq('id', p.courseId);
    if (error) fail(`aggiornamento corso ${p.slug}`, error);
  }
  for (const s of p.sections) {
    let sectionId = s.id;
    if (s.insert) {
      const { data, error } = await sb.from('sections').insert(s.insert).select('id').single();
      if (error) fail(`inserimento sezione "${s.title}"`, error);
      sectionId = data.id as string;
    } else if (s.update) {
      const { error } = await sb.from('sections').update(s.update).eq('id', sectionId!);
      if (error) fail(`aggiornamento sezione "${s.title}"`, error);
    }
    if (s.exerciseInserts.length > 0) {
      const rows = s.exerciseInserts.map((r) => ({ ...r, section_id: sectionId }));
      const { error } = await sb.from('exercises').insert(rows);
      if (error) fail(`inserimento esercizi di "${s.title}"`, error);
    }
    for (const u of s.exerciseUpdates) {
      const { error } = await sb.from('exercises').update(u.patch).eq('id', u.id);
      if (error) fail(`aggiornamento esercizio "${u.title}"`, error);
    }
  }
}

async function main() {
  const only = args.get('only');
  const slugs = contents.map((c) => c.slug).filter((s) => !only || s === only);
  console.log(`${apply ? 'APPLICO' : 'PROVA A SECCO'} sul progetto ${projectRef}, ${slugs.length} corsi`);

  const plans: CoursePlan[] = [];
  for (const slug of slugs) {
    const p = await loadPlan(slug);
    if (p) plans.push(p);
  }
  for (const p of plans) {
    const s = summarize([p]);
    const fields = Object.keys(p.coursePatch).join(', ') || 'nessuno';
    console.log(
      `${p.slug}: campi corso [${fields}] · sezioni +${s.sectionInserts} ~${s.sectionUpdates} · esercizi +${s.exerciseInserts} ~${s.exerciseUpdates}`,
    );
  }
  const total = summarize(plans);
  console.log('Totale:', total);
  if (args.has('report')) {
    fs.writeFileSync(args.get('report')!, JSON.stringify(plans, null, 2));
    console.log(`Dettaglio scritto in ${args.get('report')}`);
  }
  if (!apply) {
    console.log('Nessuna modifica fatta. Per applicare: --apply --confirm=' + projectRef);
    return;
  }
  for (const p of plans) {
    await applyPlan(p);
    console.log(`✓ ${p.slug}`);
  }
  console.log('Fatto. Rilancia senza --apply: deve risultare tutto a zero.');
}

main().catch((e) => fail('script', e instanceof Error ? e : { message: String(e) }));
