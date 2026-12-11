import { above, arpChord, cap, intervalName, noteName, pair, parseNote, QUALITIES, semisWord, spell, TRIAD_STEPS, triad, WHITE_ROOTS, type MusicEvent, type MusicScene, type View } from '../lib/music';
import { requestPlayback } from '../lib/scene';
import type { Activity } from './Lab';

export type Question = { prompt:string; notes:MusicEvent[]; choices:readonly string[]; answer:number; explanation:string; view?:View };
export type QuizState = { questions:Question[]; responses:number[]; index:number; hint:boolean };

const randomItem = <T,>(values:readonly T[]) => values[Math.floor(Math.random()*values.length)];

function shuffle<T>(values: T[]) {
  const shuffled = [...values];
  for (let index = shuffled.length-1; index>0; index--) {
    const other = Math.floor(Math.random()*(index+1));
    [shuffled[index],shuffled[other]] = [shuffled[other],shuffled[index]];
  }
  return shuffled;
}

function questionFor(type:Activity, visual:boolean):Question {
  if (type === 'demi-tons') {
    const gap = randomItem(visual ? [1,2,3,4,5] : [1,2]);
    const first = spell(60+Math.floor(Math.random()*13));
    const second = spell(first.midi+gap);
    const choices = visual ? [...new Set([gap,Math.max(1,gap-1),gap+1,gap+2])].sort((a,b)=>a-b).map(String) : ['Un demi-ton','Un ton'];
    return {prompt:visual ? `Sur le clavier, combien de demi-tons séparent ${noteName(first)} et ${noteName(second)} ?` : 'Écoute. Demi-ton ou ton ?', notes:pair(first,second),choices,answer:visual ? choices.indexOf(String(gap)) : gap-1,explanation:`${cap(noteName(first))} → ${noteName(second)} mesure ${semisWord(gap)}. Compte chaque passage à la touche voisine.`,view:visual ? 'keys' : undefined};
  }
  if (type === 'intervalles') {
    const first = parseNote(randomItem(visual ? ['C4','D4','F4','G4'] : WHITE_ROOTS));
    const answer = randomItem(visual ? [0,1,2] : [0,1]);
    const second = above(first,answer === 2 ? 1 : 2,answer === 0 ? 4 : 3);
    const interval = intervalName(first,second);
    const successive = pair(first,second);
    const simultaneous = successive.map(item => ({...item,start:3,duration:2}));
    return {prompt:visual ? 'Lis la portée. Quel est cet intervalle ?' : 'Écoute. Tierce majeure ou tierce mineure ?',notes:visual ? successive : [...successive.map((item,index)=>({...item,start:index*1.5,duration:1.5})),...simultaneous],choices:visual ? ['Tierce majeure','Tierce mineure','Seconde augmentée'] : ['Tierce majeure','Tierce mineure'],answer,explanation:`${cap(noteName(first))} → ${noteName(second)} donne ${interval.number} noms et ${semisWord(interval.semis)}. C’est une ${interval.label}.`,view:visual ? 'staff' : undefined};
  }
  const root = randomItem(['C4','D4','E4','F4','G4','A4','Bb4','Eb4']);
  const allowed = visual ? QUALITIES : QUALITIES.slice(0,2);
  const quality = randomItem(allowed);
  const chord = triad(root,quality);
  return {prompt:visual ? 'Regarde le triangle. Quelle est la qualité de l’accord ?' : 'Écoute. Accord majeur ou mineur ?',notes:visual ? chord.map(([note,role])=>({note,role,start:0,duration:3})) : arpChord(chord),choices:allowed.map(cap),answer:allowed.indexOf(quality),explanation:`${cap(noteName(parseNote(root)))} ${quality} empile deux tierces de ${TRIAD_STEPS[quality].join(' et ')} demi-tons.`,view:visual ? 'clock' : undefined};
}

export function newQuiz(type:Activity):QuizState {
  return {questions:shuffle([false,false,false,true,true].map(visual=>questionFor(type,visual))),responses:[],index:0,hint:false};
}

export function quizScore(quiz:QuizState) {
  return quiz.responses.filter((response,index)=>response === quiz.questions[index].answer).length;
}

export function quizScene(quiz:QuizState, legend:string[]):MusicScene {
  const question = quiz.questions[quiz.index];
  if (!question) return {notes:[],legend,caption:{main:`${quizScore(quiz)} sur 5`,sub:'Résultat du quiz'}};
  const revealed = quiz.responses[quiz.index] !== undefined;
  const show:View[] | undefined = revealed ? undefined : question.view ? [question.view] : quiz.hint ? ['clock','keys'] : [];
  return {notes:question.notes,legend,show,blind:!revealed};
}

export default function Quiz({quiz, setQuiz, restart, allDone}: {quiz:QuizState; setQuiz:(value:QuizState)=>void; restart:()=>void; allDone:boolean}) {
  const question = quiz.questions[quiz.index];
  if (!question) {
    const score = quizScore(quiz);
    return <div className="result">
      <h2>Résultat du quiz</h2><p className="big">{score}/5</p>
      <p>{allDone ? 'Leçon terminée.' : score >= 4 ? 'Quiz réussi. Termine les étapes et les défis pour valider la leçon.' : 'Reviens aux exemples ou à l’atelier avant de refaire une série.'}</p>
      <button className="btn" onClick={restart}>Nouvelle série</button>
    </div>;
  }
  const selected = quiz.responses[quiz.index];
  const answered = selected !== undefined;
  return <>
    <div className="score" aria-hidden="true">{quiz.questions.map((item,index) => <i key={index} className={quiz.responses[index] !== undefined ? quiz.responses[index] === item.answer ? 'ok' : 'ko' : quiz.index === index ? 'cur' : ''}/>)}</div>
    <p className="step-count">Question {quiz.index+1} sur 5 · {question.view ? 'à l’œil' : 'à l’oreille'}</p>
    <h2 className="quiz-q">{question.prompt}</h2>
    {!question.view && <div className="quiz-controls">
      <button className="btn" onClick={requestPlayback}>▶ Écouter l’extrait</button>
      {!answered && <button className="btn" aria-pressed={quiz.hint} onClick={()=>setQuiz({...quiz,hint:!quiz.hint})}>{quiz.hint ? 'Masquer l’indice' : 'Indice visuel'}</button>}
    </div>}
    <div className="answers" role="group" aria-label="Réponses proposées">
      {question.choices.map((choice,index)=><button key={choice} disabled={answered} className={answered ? index === question.answer ? 'right' : index === selected ? 'wrong' : '' : ''} onClick={()=>setQuiz({...quiz,responses:[...quiz.responses,index]})}>{choice}</button>)}
    </div>
    {answered && <>
      <p role="status" className={`feedback ${selected === question.answer ? 'ok' : 'ko'}`}>{selected === question.answer ? 'Exact. ' : 'Pas tout à fait. '}{question.explanation}</p>
      <button className="btn primary" onClick={()=>setQuiz({...quiz,index:quiz.index+1,hint:false})}>{quiz.index === 4 ? 'Voir le résultat' : 'Question suivante'}</button>
    </>}
  </>;
}
