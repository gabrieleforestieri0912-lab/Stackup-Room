import { describe, it, expect } from 'vitest';
import contents from '../../../data/course-content';
import PREVIEW from '../../../data/coursesPreviewData';
import { changedFields, docLink, exerciseRow, planCourse, sectionRow, summarize, type ExistingSection } from '../../courseSync';

// Allineamento DB <-> file dei corsi: cosa inserire, cosa aggiornare, in che formato.
const course = contents[0];
const copy = (() => {
  const p = PREVIEW[course.slug];
  return { shortDesc: p.shortDesc, longDescription: p.longDescription, duration: p.duration, level: p.level, objectives: p.objectives, requirements: p.requirements, instructor: p.instructor };
})();

describe('righe nel formato letto dalla pagina del corso', () => {
  it('JSONB come array veri, non stringhe JSON', () => {
    const s = sectionRow(course.sections[0], 0);
    expect(Array.isArray(s.docs_links)).toBe(true);
    expect(Array.isArray(s.troubleshooting)).toBe(true);
    const e = exerciseRow(course.sections[0].exercises[0], 0);
    expect(Array.isArray(e.test_cases)).toBe(true);
    expect(Array.isArray(e.hints)).toBe(true);
  });
  it('suggerimenti {content}, errori {error, fix}, link {label, url}', () => {
    const e = exerciseRow({ ...course.sections[0].exercises[0], hints: ['a', 'b'], commonErrors: ['x'] }, 0);
    expect(e.hints).toEqual([{ content: 'a', order: 0 }, { content: 'b', order: 1 }]);
    expect(e.common_errors).toEqual([{ error: 'x', fix: '' }]);
    expect(docLink('https://angular.dev/guide/')).toEqual({ label: 'angular.dev/guide', url: 'https://angular.dev/guide/' });
  });
});

describe('piano di aggiornamento', () => {
  it('database vuoto: inserisce tutte le sezioni e gli esercizi, aggiorna i testi del corso', () => {
    const plan = planCourse(course, 'c1', { description: 'vecchia' }, copy, []);
    const s = summarize([plan]);
    expect(s.sectionInserts).toBe(course.sections.length);
    expect(s.exerciseInserts).toBe(course.sections.reduce((n, x) => n + x.exercises.length, 0));
    expect(plan.coursePatch.description).toBe(copy.shortDesc);
    expect(plan.sections[0].insert?.course_id).toBe('c1');
  });

  it('database già allineato: nessuna modifica (rilanciabile)', () => {
    const existing: ExistingSection[] = course.sections.map((sec, i) => ({
      ...sectionRow(sec, i),
      id: `s${i}`,
      title: sec.title,
      exercises: sec.exercises.map((e, j) => ({ ...exerciseRow(e, j), id: `e${i}-${j}`, title: e.title })),
    }));
    const current = {
      description: copy.shortDesc, long_description: copy.longDescription, duration: copy.duration, level: copy.level,
      learning_objectives: copy.objectives, prerequisites: copy.requirements, instructor_name: copy.instructor.name, instructor_bio: copy.instructor.role,
    };
    const s = summarize([planCourse(course, 'c1', current, copy, existing)]);
    expect(s).toMatchObject({ courseFields: 0, sectionInserts: 0, sectionUpdates: 0, exerciseInserts: 0, exerciseUpdates: 0 });
  });

  it('un esercizio cambiato: aggiorna solo i campi diversi, riconosciuto dal titolo', () => {
    const sec = course.sections[0];
    const ex = sec.exercises[0];
    const old = { ...exerciseRow(ex, 0), id: 'e0', title: ex.title, solution: 'vecchia soluzione' };
    const existing: ExistingSection[] = [{ ...sectionRow(sec, 0), id: 's0', title: sec.title, exercises: [old] }];
    const plan = planCourse(course, 'c1', {}, undefined, existing);
    const first = plan.sections[0];
    expect(first.insert).toBeUndefined();
    expect(first.exerciseUpdates).toEqual([{ id: 'e0', title: ex.title, patch: { solution: ex.solution } }]);
    expect(first.exerciseInserts).toHaveLength(sec.exercises.length - 1);
    expect(plan.coursePatch).toEqual({});
  });

  it('changedFields confronta anche array e oggetti', () => {
    expect(changedFields({ a: [1, 2], b: 'x' }, { a: [1, 2], b: 'y' })).toEqual({ b: 'y' });
  });

  it('JSONB riletto dal database con le chiavi riordinate non conta come modifica', () => {
    const fromDb = { docs_links: [{ url: 'https://x.dev', label: 'x.dev' }] };
    expect(changedFields(fromDb, { docs_links: [{ label: 'x.dev', url: 'https://x.dev' }] })).toEqual({});
  });

  it('ogni corso dei file ha i testi rivisti in coursesPreviewData', () => {
    expect(contents.filter((c) => !PREVIEW[c.slug]).map((c) => c.slug)).toEqual([]);
  });
});
