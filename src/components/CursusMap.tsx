import { useProgress } from './useProgress';
import { lessonStatus } from '../lib/progress';
import type { PlanPart } from '../data/cursus';

interface LessonCard {
  slug: string;
  title: string;
  duration: string;
  kicker: string;
  intro: string;
  steps: number;
}

/**
 * Carte du cursus, partie par partie. Les leçons publiées sont des cartes avec leur progression ;
 * les autres sont annoncées « bientôt ». Une partie sans leçon publiée est repliée.
 */
export default function CursusMap({ lessons, plan, base = '/' }: { lessons: LessonCard[]; plan: PlanPart[]; base?: string }) {
  const progress = useProgress();
  const bySlug = new Map(lessons.map((l) => [l.slug, l]));
  let number = 0;

  return (
    <div className="cursus">
      {plan.map((part, p) => {
        const items = part.lessons.map((entry) => ({ entry, number: ++number, card: entry.slug ? bySlug.get(entry.slug) : undefined }));
        const published = items.filter((i) => i.card).length;
        const list = (
          <ol className="cursus-list">
            {items.map(({ entry, number: n, card }) => {
              if (!card) {
                return (
                  <li key={entry.title} className="cursus-item soon" aria-disabled="true">
                    <span className="num" aria-hidden="true">{n}</span>
                    <span className="body">
                      <span className="meta">Bientôt</span>
                      <span className="title">{entry.title}</span>
                      <span className="desc">{entry.note}</span>
                    </span>
                  </li>
                );
              }
              const s = lessonStatus(progress[card.slug], card.steps);
              const label = s.done ? 'Terminée' : s.started ? 'En cours' : 'À découvrir';
              return (
                <li key={card.slug} className={`cursus-item available ${s.done ? 'done' : ''}`}>
                  <a href={`${base}lecons/${card.slug}/`}>
                    <span className="num" aria-hidden="true">{s.done ? '✓' : n}</span>
                    <span className="body">
                      <span className="meta">{card.duration}</span>
                      <span className="title">{card.title}</span>
                      <span className="desc">{card.intro}</span>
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
        );
        return (
          <section key={part.title} className="cursus-part" aria-labelledby={`partie-${p + 1}`}>
            <header className="part-head">
              <p className="part-num">Partie {p + 1}</p>
              <h3 id={`partie-${p + 1}`}>{part.title}</h3>
              <p className="part-goal">{part.goal}</p>
              <p className="part-count">
                {published > 0 ? `${published} leçon${published > 1 ? 's' : ''} sur ${items.length} disponible${published > 1 ? 's' : ''}` : `${items.length} leçons prévues`}
              </p>
            </header>
            {published > 0 ? (
              list
            ) : (
              <details className="part-details">
                <summary>Voir les leçons prévues</summary>
                {list}
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
