import { useProgress } from './useProgress';
import { CHALLENGES_NEEDED, lessonStatus, QUIZ_PASS } from '../lib/progress';

/** Résumé de progression d'une leçon (étapes, défis, quiz). */
export default function LessonProgress({ lesson, steps }: { lesson: string; steps: number }) {
  const progress = useProgress();
  const s = lessonStatus(progress[lesson], steps);
  return (
    <div className={s.done ? 'lesson-progress done' : 'lesson-progress'} aria-label="Ta progression">
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${Math.round(s.ratio * 100)}%` }} />
      </div>
      <ul>
        <li className={s.steps >= steps ? 'ok' : ''}>Étapes {s.steps}/{steps}</li>
        <li className={s.challenges >= CHALLENGES_NEEDED ? 'ok' : ''}>Défis {s.challenges}/{CHALLENGES_NEEDED}</li>
        <li className={s.quiz >= QUIZ_PASS ? 'ok' : ''}>Quiz {s.quiz}/5</li>
      </ul>
      {s.done && <p className="done-msg">Leçon terminée ✓</p>}
    </div>
  );
}
