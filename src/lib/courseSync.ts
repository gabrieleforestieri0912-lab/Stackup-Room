// Allineamento dei corsi nel database ai file del repo (course-content e
// coursesPreviewData). Logica pura: decide cosa inserire o aggiornare, senza
// toccare il database. Lo script src/scripts/update-courses-content.ts la usa.
//
// Regole: niente cancellazioni; sezioni ed esercizi si riconoscono dal titolo
// (come nel seed); un campo si aggiorna solo se il valore è davvero diverso.
// I campi JSONB ricevono array veri, nel formato che legge la pagina del corso.

import type { SeedCourseContent, SeedExercise, SeedSection } from '../data/course-content/types';

export type Row = Record<string, unknown>;

/** Testi del corso rivisti (da coursesPreviewData). */
export interface CourseCopy {
  shortDesc: string;
  longDescription: string;
  duration: number;
  level: string;
  objectives: string[];
  requirements: string[];
  instructor: { name: string; role: string };
}

// Postgres riordina le chiavi degli oggetti JSONB: si confronta a chiavi ordinate.
const canonical = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.keys(v as Row).sort().map((k) => [k, canonical((v as Row)[k])]))
      : v;
const same = (a: unknown, b: unknown) => JSON.stringify(canonical(a ?? null)) === JSON.stringify(canonical(b ?? null));

/** Solo i campi di `desired` che differiscono da `current`. */
export function changedFields(current: Row, desired: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(desired)) {
    if (!same(current[k], v)) out[k] = v;
  }
  return out;
}

/** "https://angular.dev/guide/components" -> { label: "angular.dev/guide/components", url } */
export function docLink(url: string) {
  const label = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return { label, url };
}

/** Le frasi dei file sono avvertenze singole: vanno nel campo `error`. */
const asErrorFix = (items?: string[]) => (items ?? []).map((error) => ({ error, fix: '' }));

export function courseRow(copy: CourseCopy): Row {
  return {
    description: copy.shortDesc,
    long_description: copy.longDescription,
    duration: copy.duration,
    level: copy.level,
    learning_objectives: copy.objectives,
    prerequisites: copy.requirements,
    instructor_name: copy.instructor.name,
    instructor_bio: copy.instructor.role,
  };
}

export function sectionRow(s: SeedSection, order: number): Row {
  return {
    title: s.title,
    description: s.description,
    content: s.content,
    duration: s.duration ?? 0,
    objective: s.objective,
    checkpoint_title: s.checkpointTitle,
    checkpoint_description: s.checkpointDescription,
    docs_links: (s.docsLinks ?? []).map(docLink),
    troubleshooting: asErrorFix(s.troubleshooting),
    order,
  };
}

export function exerciseRow(e: SeedExercise, order: number): Row {
  return {
    title: e.title,
    description: e.description,
    type: e.type,
    difficulty: e.difficulty,
    points: e.points,
    why: e.why,
    how: e.how,
    instructions: e.instructions,
    common_errors: asErrorFix(e.commonErrors),
    checkpoint: e.checkpoint ?? null,
    is_checkpoint: !!e.isCheckpoint,
    starter_code: e.starterCode,
    solution: e.solution,
    test_cases: e.testCases ?? [],
    hints: (e.hints ?? []).map((content, i) => ({ content, order: i })),
    order,
  };
}

export interface ExistingSection extends Row {
  id: string;
  title: string;
  exercises: (Row & { id: string; title: string })[];
}

export interface SectionPlan {
  title: string;
  /** null = sezione da creare */
  id: string | null;
  insert?: Row;
  update?: Row;
  exerciseInserts: Row[];
  exerciseUpdates: { id: string; title: string; patch: Row }[];
}

export interface CoursePlan {
  slug: string;
  courseId: string;
  coursePatch: Row;
  sections: SectionPlan[];
}

/** Cosa fare per un corso, confrontando il database con i file. */
export function planCourse(
  content: SeedCourseContent,
  courseId: string,
  currentCourse: Row,
  copy: CourseCopy | undefined,
  existing: ExistingSection[],
): CoursePlan {
  const byTitle = new Map(existing.map((s) => [s.title, s]));
  const sections: SectionPlan[] = content.sections.map((s, i) => {
    const desired = sectionRow(s, i);
    const found = byTitle.get(s.title);
    const exByTitle = new Map((found?.exercises ?? []).map((e) => [e.title, e]));
    const exerciseInserts: Row[] = [];
    const exerciseUpdates: SectionPlan['exerciseUpdates'] = [];
    s.exercises.forEach((e, j) => {
      const row = exerciseRow(e, j);
      const cur = exByTitle.get(e.title);
      if (!cur) exerciseInserts.push(row);
      else {
        const patch = changedFields(cur, row);
        if (Object.keys(patch).length > 0) exerciseUpdates.push({ id: cur.id, title: e.title, patch });
      }
    });
    if (!found) return { title: s.title, id: null, insert: { ...desired, course_id: courseId }, exerciseInserts, exerciseUpdates };
    const update = changedFields(found, desired);
    return {
      title: s.title,
      id: found.id,
      update: Object.keys(update).length > 0 ? update : undefined,
      exerciseInserts,
      exerciseUpdates,
    };
  });
  return {
    slug: content.slug,
    courseId,
    coursePatch: copy ? changedFields(currentCourse, courseRow(copy)) : {},
    sections,
  };
}

export function summarize(plans: CoursePlan[]) {
  let courseFields = 0, sectionInserts = 0, sectionUpdates = 0, exerciseInserts = 0, exerciseUpdates = 0;
  for (const p of plans) {
    courseFields += Object.keys(p.coursePatch).length;
    for (const s of p.sections) {
      if (s.insert) sectionInserts++;
      if (s.update) sectionUpdates++;
      // Gli esercizi di una sezione nuova si inseriscono dopo di lei.
      exerciseInserts += s.exerciseInserts.length;
      exerciseUpdates += s.exerciseUpdates.length;
    }
  }
  return { courses: plans.length, courseFields, sectionInserts, sectionUpdates, exerciseInserts, exerciseUpdates };
}
