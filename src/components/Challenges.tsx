import { useProgress } from './useProgress';

export interface Defi {
  id: string;
  texte: string;
}

/** Liste des défis d'un atelier, cochés quand ils sont réussis (enregistré dans le navigateur). */
export default function Challenges({ lesson, defis, flash }: { lesson: string; defis: Defi[]; flash?: string | null }) {
  const progress = useProgress();
  const done = progress[lesson]?.challenges ?? [];
  return (
    <div className="challenges">
      <h4>Défis</h4>
      <ul>
        {defis.map((d) => {
          const ok = done.includes(d.id);
          return (
            <li key={d.id} className={ok ? 'done' : ''}>
              <span className="check" aria-hidden="true">{ok ? '✓' : ''}</span>
              <span>{d.texte}</span>
              <span className="sr-only">{ok ? ' (réussi)' : ' (à faire)'}</span>
            </li>
          );
        })}
      </ul>
      <p className="flash" role="status" aria-live="polite">
        {flash ?? ''}
      </p>
    </div>
  );
}
