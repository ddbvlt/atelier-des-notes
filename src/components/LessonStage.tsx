import { useStore } from '@nanostores/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fromSpecs } from '../lib/music';
import { completed, loadProgress, progress, recordProgress } from '../lib/progress';
import { scene, type Lesson } from '../lib/scene';
import Lab, { labScene, newLab, pickLab, solvedChallenges, type Activity, type LabState } from './Lab';
import Quiz, { newQuiz, quizScene, quizScore, type QuizState } from './Quiz';
import Scene from './Scene';
import Stepper from './Stepper';

type Mode = 'learn' | 'lab' | 'quiz';
const MODES: [Mode,string][] = [['learn','Découvrir'],['lab','Expérimenter'],['quiz','À toi de jouer']];
const EMPTY: number[] = [];

export default function LessonStage({lesson, slug}: {lesson:Lesson; slug:string}) {
  const [mode,setMode] = useState<Mode>('learn');
  const [step,setStep] = useState(0);
  const activity = lesson.activity as Activity | undefined;
  const [lab,setLab] = useState(() => activity ? newLab(activity) : null);
  const [quiz,setQuiz] = useState<QuizState | null>(null);
  const stats = useStore(progress)[slug];
  const allDone = completed(stats,lesson.steps.length);

  const active = useMemo(() => {
    if (mode === 'lab' && lab) return labScene(lab,lesson.legend);
    if (mode === 'quiz' && quiz) return quizScene(quiz,lesson.legend);
    const item = lesson.steps[step];
    return {notes:fromSpecs(item.notes), legend:lesson.legend, caption:item.caption};
  }, [mode,lab,quiz,lesson,step]);

  useEffect(() => {
    scene.set(active);
    return () => { if (scene.get() === active) scene.set(null); };
  }, [active]);

  useEffect(() => {
    loadProgress();
    if (mode === 'learn') recordProgress(slug,entry=>({...entry,seen:[...new Set([...entry.seen,step])]}));
  }, [mode,slug,step]);

  function navigate(next:Mode) {
    if (next === 'quiz' && !quiz && activity) setQuiz(newQuiz(activity));
    setMode(next);
  }

  const changeLab = useCallback((value:LabState) => {
    setLab(value);
    const matches = solvedChallenges(value).flatMap((matched,index)=>matched ? [index] : []);
    if (matches.length) recordProgress(slug,entry=>({...entry,challenges:[...new Set([...entry.challenges,...matches])]}));
  },[slug]);

  const onPick = useCallback((pitch:number) => {
    if (mode !== 'lab' || !lab) return;
    const value = pickLab(lab,pitch);
    if (value !== lab) changeLab(value);
  },[mode,lab,changeLab]);

  function updateQuiz(value:QuizState) {
    setQuiz(value);
    if (value.index === value.questions.length) recordProgress(slug,entry=>({...entry,best:Math.max(entry.best,quizScore(value))}));
  }

  return <div className="lesson-layout">
    <div className="lesson-col">
      <div className="hero"><div className="kicker">{lesson.kicker}</div><h1>{lesson.title}</h1><p>{lesson.intro}</p></div>
      {activity && <div className="modes" role="group" aria-label="Activité">
        {MODES.map(([value,label]) => <button key={value} aria-pressed={mode === value} onClick={()=>navigate(value)}>{label}</button>)}
      </div>}
      <section className="panel" aria-label="Contenu de la leçon">
        {mode === 'learn' && <Stepper lesson={lesson} step={step} seen={stats?.seen ?? EMPTY} go={setStep} openLab={()=>navigate('lab')} showLab={Boolean(activity)}/>}
        {mode === 'lab' && lab && <Lab state={lab} done={stats?.challenges ?? EMPTY} change={changeLab} openQuiz={()=>navigate('quiz')}/>}
        {mode === 'quiz' && quiz && activity && <Quiz quiz={quiz} setQuiz={updateQuiz} restart={()=>setQuiz(newQuiz(activity))} allDone={allDone}/>}
      </section>
      {activity && <p className="small muted lesson-progress" role="status">{allDone ? 'Leçon terminée' : `${stats?.seen.length ?? 0}/${lesson.steps.length} étapes · ${stats?.challenges.length ?? 0}/3 défis · Quiz ${stats?.best ?? 0}/5`}</p>}
    </div>
    <Scene initial={active} slug={slug} onPick={onPick}/>
  </div>;
}
