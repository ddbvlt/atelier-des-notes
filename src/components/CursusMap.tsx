import { useProgress } from './useProgress';
import { lessonStatus } from '../lib/progress';

interface LessonCard {
  slug: string;
  title: string;
  part: string;
  duration: string;
  kicker: string;
  intro: string;
  steps: number;
}
interface Upcoming {
  title: string;
  part: string;
  note: string;
}

/** Carte du cursus : leçons disponibles (avec progression) puis leçons à venir. */
export default function CursusMap({ lessons, upcoming, base = '/' }: { lessons: LessonCard[]; upcoming: Upcoming[]; base?: string }) {
  const progress = useProgress();
  return (
    <div className="cursus">
      <ol className="cursus-list">
        {lessons.map((l, i) => {
          const s = lessonStatus(progress[l.slug], l.steps);
          const label = s.done ? 'Terminée' : s.started ? 'En cours' : 'À découvrir';
          return (
            <li key={l.slug} className={`cursus-item available ${s.done ? 'done' : ''}`}>
              <a href={`${base}lecons/${l.slug}/`}>
                <span className="num" aria-hidden="true">{s.done ? '✓' : i + 1}</span>
                <span className="body">
                  <span className="meta">{l.part} · {l.duration}</span>
                  <span className="title">{l.title}</span>
                  <span className="desc">{l.intro}</span>
                  <span className="progress-line">
                    <span className="bar" aria-hidden="true"><span style={{ width: `${Math.round(s.ratio * 100)}%` }} /></span>
                    <span className="state">{label}</span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <h3 className="soon-title">Bientôt, dans l’ordre d’Open Music Theory</h3>
      <ol className="cursus-list soon">
        {upcoming.map((u) => (
          <li key={u.title} className="cursus-item soon" aria-disabled="true">
            <span className="num" aria-hidden="true">·</span>
            <span className="body">
              <span className="meta">{u.part} · bientôt</span>
              <span className="title">{u.title}</span>
              <span className="desc">{u.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
