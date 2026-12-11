/**
 * Progression enregistrée dans le navigateur (localStorage).
 * Une leçon est terminée quand toutes ses étapes ont été vues,
 * ses 3 défis réussis et son quiz réussi avec au moins 4/5.
 */
import { atom } from 'nanostores';

export interface LessonProgress {
  steps: number[];
  challenges: string[];
  quizBest: number;
  stepCount?: number;
}

type ProgressMap = Record<string, LessonProgress>;

const KEY = 'atelier-des-notes:progression';
export const CHALLENGES_NEEDED = 3;
export const QUIZ_PASS = 4;

function load(): ProgressMap {
  if (typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as ProgressMap;
  } catch {
    return {};
  }
}

export const $progress = atom<ProgressMap>({});
let loaded = false;

/** À appeler côté navigateur, au montage d'un composant. */
export function initProgress() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  $progress.set(load());
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) $progress.set(load());
  });
}

function update(slug: string, fn: (p: LessonProgress) => LessonProgress) {
  initProgress();
  const all = { ...$progress.get() };
  const cur = all[slug] ?? { steps: [], challenges: [], quizBest: 0 };
  all[slug] = fn({ ...cur, steps: [...cur.steps], challenges: [...cur.challenges] });
  $progress.set(all);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* stockage indisponible (navigation privée) : on garde la progression en mémoire */
  }
}

export function markStep(slug: string, index: number, stepCount: number) {
  const p = $progress.get()[slug];
  if (p?.steps.includes(index) && p.stepCount === stepCount) return;
  update(slug, (p) => ({ ...p, stepCount, steps: p.steps.includes(index) ? p.steps : [...p.steps, index].sort() }));
}

export function markChallenge(slug: string, id: string) {
  if ($progress.get()[slug]?.challenges.includes(id)) return;
  update(slug, (p) => ({ ...p, challenges: [...p.challenges, id] }));
}

export function recordQuiz(slug: string, score: number) {
  update(slug, (p) => ({ ...p, quizBest: Math.max(p.quizBest, score) }));
}

export function resetProgress(slug: string) {
  update(slug, () => ({ steps: [], challenges: [], quizBest: 0 }));
}

export function lessonStatus(p: LessonProgress | undefined, stepCount: number) {
  const steps = p ? p.steps.filter((i) => i < stepCount).length : 0;
  const challenges = p ? Math.min(p.challenges.length, CHALLENGES_NEEDED) : 0;
  const quiz = p?.quizBest ?? 0;
  const done = steps >= stepCount && challenges >= CHALLENGES_NEEDED && quiz >= QUIZ_PASS;
  const ratio = (steps / stepCount + challenges / CHALLENGES_NEEDED + Math.min(quiz, QUIZ_PASS) / QUIZ_PASS) / 3;
  return { steps, challenges, quiz, done, ratio, started: ratio > 0 };
}
