import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $activeTab, $rhythm, $scene } from '../lib/store';
import type { RhythmRow } from '../lib/rythme';
import { playRhythm } from './rythme-audio';
import { sceneFromSpec, type Clef, type NoteSpec } from '../lib/scene';
import { initProgress, markStep } from '../lib/progress';
import { playScene } from './audio';
import RichText from './RichText';
import DeuxComptes from './DeuxComptes';

export interface Etape {
  titre: string;
  texte: string;
  /** [note, rôle, début en temps, durée en temps] */
  notes?: NoteSpec[];
  /** Texte imposé pour la lecture au-dessus des vues. */
  lecture?: { titre: string; sous?: string };
  /** Vue à montrer sur mobile pour cette étape : clock, staff, keyboard ou roll (facultatif). */
  vue?: 'clock' | 'staff' | 'keyboard' | 'roll';
  /** Figures « les deux comptes » sous le texte : [note grave, note aiguë] (facultatif). */
  comptes?: [string, string][];
  /** Clé de la portée : 'sol' (par défaut), 'fa' ou 'deux' (grande portée). */
  cle?: Clef;
  /** Leçons de rythme : les lignes de la frise (à la place des notes). */
  rythme?: RhythmRow[];
}

interface Props {
  lesson: string;
  etapes: Etape[];
}

/** Onglet « Découvrir » : une suite d'étapes courtes, chacune avec sa scène. */
export default function Stepper({ lesson, etapes }: Props) {
  const [i, setI] = useState(0);
  const tab = useStore($activeTab);
  const step = etapes[i];

  useEffect(() => initProgress(), []);

  useEffect(() => {
    if (tab !== 'decouvrir') return;
    if (step.rythme) {
      $rhythm.set({ id: `${lesson}-etape-${i}`, rows: step.rythme, caption: step.lecture ? { title: step.lecture.titre, sub: step.lecture.sous } : undefined });
      markStep(lesson, i, etapes.length);
      return;
    }
    $scene.set(
      sceneFromSpec(`${lesson}-etape-${i}`, step.notes ?? [], {
        caption: step.lecture ? { title: step.lecture.titre, sub: step.lecture.sous } : undefined,
        focus: step.vue ?? 'main',
        clef: step.cle,
      }),
    );
    markStep(lesson, i, etapes.length);
  }, [i, tab]);

  const go = (n: number) => {
    const next = Math.max(0, Math.min(etapes.length - 1, n));
    setI(next);
    // Un geste de l'utilisateur : on peut jouer tout de suite la nouvelle scène.
    setTimeout(replay, 30);
  };
  const replay = () => {
    const r = $rhythm.get();
    if (etapes.some((e) => e.rythme) && r) playRhythm(r);
    else playScene($scene.get());
  };

  return (
    <div className="stepper">
      <ol className="step-dots" aria-label="Étapes">
        {etapes.map((e, k) => (
          <li key={k}>
            <button
              type="button"
              className={k === i ? 'dot-btn current' : 'dot-btn'}
              aria-current={k === i ? 'step' : undefined}
              aria-label={`Étape ${k + 1} : ${e.titre}`}
              onClick={() => go(k)}
            >
              {k + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="step-body" aria-live="polite">
        <p className="step-count">
          Étape {i + 1} sur {etapes.length}
        </p>
        <h3>{step.titre}</h3>
        <RichText text={step.texte} />
        {step.comptes && (
          <div className="dc-group">
            {step.comptes.map(([de, a]) => (
              <DeuxComptes key={`${de}-${a}`} de={de} a={a} />
            ))}
          </div>
        )}
      </div>
      <div className="step-nav">
        <button type="button" className="btn" onClick={() => go(i - 1)} disabled={i === 0}>
          ← Précédente
        </button>
        <button type="button" className="btn" onClick={replay}>
          ▶ Réécouter
        </button>
        <button type="button" className="btn btn-primary" onClick={() => go(i + 1)} disabled={i === etapes.length - 1}>
          Suivante →
        </button>
      </div>
      {i === etapes.length - 1 && (
        <p className="step-end">
          C’était la dernière étape. Dans l’onglet <a href="#experimenter" data-tab-link="experimenter">Expérimenter</a>, tu peux essayer avec tes propres notes.
        </p>
      )}
    </div>
  );
}
