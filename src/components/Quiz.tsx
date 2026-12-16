import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $activeTab, $rhythm, $scene } from '../lib/store';
import type { RhythmRow } from '../lib/rythme';
import { playRhythm } from './rythme-audio';
import { sceneFromSpec, type Clef, type NoteSpec, type Scene, type ViewName } from '../lib/scene';
import { QUIZ_PASS, recordQuiz } from '../lib/progress';
import { useProgress } from './useProgress';
import { playScene, stopAll } from './audio';
import RichText from './RichText';

export interface Question {
  /** [note, rôle, début en temps, durée en temps] */
  notes?: NoteSpec[];
  question: string;
  choix: string[];
  reponse: string;
  /** Vues laissées visibles (questions « à l'œil »). Absent = tout est voilé : on écoute. */
  montrer?: ViewName[];
  /** Vues dévoilées par le bouton « Indice ». */
  indice?: ViewName[];
  /** Explication affichée après la réponse. */
  explication?: string;
  /** Clé de la portée : 'sol' (par défaut), 'fa' ou 'deux'. */
  cle?: Clef;
  /** true = la portée n'écrit pas le nom des notes avant la réponse (questions de lecture). */
  cacherNoms?: boolean;
  /** Leçons de rythme : la frise de la question (à la place des notes). */
  rythme?: RhythmRow[];
  /** Frise : ne pas écrire le tempo avant la réponse. */
  cacherTempo?: boolean;
}

interface Props {
  lesson: string;
  /** Questions à l'oreille (on en tire `nbOreille`). */
  oreille: Question[];
  /** Questions à l'œil (on en tire `nbOeil`). */
  oeil: Question[];
  nbOreille?: number;
  nbOeil?: number;
}

const ALL: ViewName[] = ['clock', 'staff', 'keyboard', 'roll', 'reading'];
const VIEW_FR: Record<ViewName, string> = { clock: 'horloge', staff: 'portée', keyboard: 'clavier', roll: 'piano roll', reading: 'lecture' };

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Phase = 'intro' | 'question' | 'fin';

/** Onglet « À toi de jouer » : 5 questions mélangées, à l'oreille et à l'œil. */
export default function Quiz({ lesson, oreille, oeil, nbOreille = 3, nbOeil = 2 }: Props) {
  const tab = useStore($activeTab);
  const progress = useProgress();
  const [phase, setPhase] = useState<Phase>('intro');
  const [list, setList] = useState<(Question & { ear: boolean })[]>([]);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState(0);
  const best = progress[lesson]?.quizBest ?? 0;
  const total = nbOreille + nbOeil;
  const q = list[i];
  const rythmique = [...oreille, ...oeil].some((x) => x.rythme);

  const sceneFor = (qq: Question & { ear: boolean }, k: number, answered: boolean, withHint: boolean): Scene => {
    const visible = new Set<ViewName>(answered ? ALL : [...(qq.montrer ?? []), ...(withHint ? qq.indice ?? [] : [])]);
    const veil = Object.fromEntries(ALL.map((v) => [v, !visible.has(v)]));
    const shown = [...(qq.montrer ?? []), ...(withHint ? qq.indice ?? [] : [])].find((v) => v !== 'reading');
    return sceneFromSpec(`${lesson}-quiz-${k}-${answered}-${withHint}`, qq.notes ?? [], {
      veil,
      focus: answered ? undefined : (shown as Scene['focus']),
      clef: qq.cle,
      labels: answered || !qq.cacherNoms,
    });
  };

  /** Frise d'une question de rythme : voilée à l'oreille tant qu'on n'a pas répondu. */
  const rhythmFor = (qq: Question & { ear: boolean }, k: number, answered: boolean) => ({
    id: `${lesson}-quiz-${k}-${answered}`,
    rows: qq.rythme!,
    voile: qq.ear && !answered,
    cacherTempo: qq.cacherTempo && !answered,
    caption: answered ? { title: 'Réponse', sub: qq.reponse } : { title: qq.ear ? 'Écoute bien' : 'Regarde la frise' },
  });
  const replay = () => {
    const r = $rhythm.get();
    if (q?.rythme && r) playRhythm(r);
    else playScene($scene.get());
  };

  useEffect(() => {
    if (tab !== 'jouer') return;
    if (phase === 'question' && q?.rythme) $rhythm.set(rhythmFor(q, i, answer !== null));
    else if (phase === 'question' && q) $scene.set(sceneFor(q, i, answer !== null, hint));
    else {
      const caption = { title: phase === 'fin' ? `Score : ${score}/${total}` : 'Prêt pour le quiz ?', sub: phase === 'fin' ? undefined : `${nbOreille} questions à l’oreille, ${nbOeil} à l’œil` };
      if (rythmique) $rhythm.set({ id: `${lesson}-quiz-${phase}`, rows: [], caption });
      else $scene.set({ id: `${lesson}-quiz-${phase}`, notes: [], caption });
    }
  }, [tab, phase, i, answer, hint]);

  const showQuestion = (qs: typeof list, k: number) => {
    const qq = qs[k];
    if (qq.rythme) {
      const r = rhythmFor(qq, k, false);
      $rhythm.set(r);
      if (qq.ear) setTimeout(() => playRhythm(r), 60);
      return;
    }
    const sc = sceneFor(qq, k, false, false);
    $scene.set(sc);
    if (qq.ear) setTimeout(() => playScene(sc), 60);
  };

  const start = () => {
    const qs = shuffle([
      ...shuffle(oreille).slice(0, nbOreille).map((x) => ({ ...x, ear: true })),
      ...shuffle(oeil).slice(0, nbOeil).map((x) => ({ ...x, ear: false })),
    ]);
    setList(qs);
    setI(0);
    setAnswer(null);
    setHint(false);
    setScore(0);
    setPhase('question');
    showQuestion(qs, 0);
  };

  const choose = (c: string) => {
    if (answer !== null) return;
    setAnswer(c);
    if (c === q.reponse) setScore((s) => s + 1);
  };

  const next = () => {
    stopAll();
    if (i + 1 >= list.length) {
      const final = score;
      recordQuiz(lesson, final);
      setPhase('fin');
      return;
    }
    setI(i + 1);
    setAnswer(null);
    setHint(false);
    showQuestion(list, i + 1);
  };

  if (phase === 'intro') {
    return (
      <div className="quiz">
        <p>
          {rythmique
            ? `Le quiz a ${total} questions. Pour ${nbOreille} d’entre elles, la frise est cachée et tu réponds à l’oreille. Pour les ${nbOeil} autres, tu réponds en lisant la frise.`
            : `Le quiz a ${total} questions. Pour ${nbOreille} d’entre elles, les vues sont cachées et tu réponds à l’oreille. Pour les ${nbOeil} autres, tu réponds en lisant une seule vue.`}
        </p>
        <p className="muted">
          Avec {QUIZ_PASS} bonnes réponses sur {total}, la leçon est validée.{best > 0 && ` Ton meilleur score : ${best}/${total}.`}
        </p>
        <button type="button" className="btn btn-primary" onClick={start}>
          Commencer le quiz
        </button>
      </div>
    );
  }

  if (phase === 'fin') {
    const ok = score >= QUIZ_PASS;
    return (
      <div className="quiz">
        <p className={ok ? 'quiz-result ok' : 'quiz-result'} role="status">
          {score}/{total} — {ok ? 'Quiz réussi.' : `Il faut ${QUIZ_PASS} bonnes réponses pour valider. Tu peux recommencer.`}
        </p>
        <p className="muted">Meilleur score : {Math.max(best, score)}/{total}</p>
        <button type="button" className="btn btn-primary" onClick={start}>
          Recommencer
        </button>
      </div>
    );
  }

  const correct = answer !== null && answer === q.reponse;
  return (
    <div className="quiz">
      <p className="step-count">
        Question {i + 1} sur {list.length} · {q.ear ? 'à l’oreille' : `à l’œil (${q.rythme ? 'frise' : (q.montrer ?? []).map((v) => VIEW_FR[v]).join(', ')})`}
      </p>
      <h3 className="quiz-question">{q.question}</h3>
      <div className="quiz-tools">
        {q.ear && (
          <button type="button" className="btn" onClick={replay}>
            ▶ Réécouter
          </button>
        )}
        {q.indice && answer === null && !hint && (
          <button type="button" className="btn btn-ghost" onClick={() => setHint(true)}>
            Indice : voir {q.indice.map((v) => VIEW_FR[v]).join(' et ')}
          </button>
        )}
      </div>
      <div className="quiz-choices" role="group" aria-label="Réponses possibles">
        {q.choix.map((c) => {
          let cls = 'choice';
          if (answer !== null && c === q.reponse) cls += ' right';
          else if (answer === c) cls += ' wrong';
          return (
            <button key={c} type="button" className={cls} onClick={() => choose(c)} disabled={answer !== null}>
              {c}
            </button>
          );
        })}
      </div>
      {answer !== null && (
        <div className={correct ? 'feedback ok' : 'feedback'} role="status">
          <p>
            <strong>{correct ? 'Juste !' : `Pas tout à fait : c’était « ${q.reponse} ».`}</strong>
          </p>
          {q.explication && <RichText text={q.explication} />}
          <button type="button" className="btn btn-primary" onClick={next}>
            {i + 1 >= list.length ? 'Voir le score' : 'Question suivante →'}
          </button>
        </div>
      )}
    </div>
  );
}
