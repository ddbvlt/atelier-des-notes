import type { Lesson } from '../lib/scene';

export default function Stepper({lesson, step, seen, go, openLab, showLab}: {lesson:Lesson; step:number; seen:number[]; go:(n:number)=>void; openLab:()=>void; showLab:boolean}) {
  const current = lesson.steps[step];
  return <>
    <div className="stepbar" role="group" aria-label="Étapes de la leçon">
      {lesson.steps.map((item,index) => <button key={item.title} type="button" className={index === step ? 'cur' : seen.includes(index) ? 'seen' : ''} aria-current={index === step ? 'step' : undefined} aria-label={`Étape ${index+1} · ${item.title}`} onClick={() => go(index)}/>)}
    </div>
    <p className="step-count">Étape {step+1} sur {lesson.steps.length}</p>
    <h2>{current.title}</h2>
    <p>{current.text}</p>
    {current.namePath && <div className="contour" aria-label="Compter les noms de notes">
      {current.namePath.map((name,index) => <span key={index}><b>{name}</b><small>{index+1}</small></span>)}
    </div>}
    {step === lesson.steps.length-1 && <div className="takeaway"><b>À retenir</b><span>{lesson.takeaway}</span></div>}
    <div className="nav-row">
      <button className="btn" type="button" disabled={step === 0} onClick={() => go(step-1)}>Précédente</button>
      <span className="grow"/>
      {step < lesson.steps.length-1 ? <button className="btn primary" onClick={() => go(step+1)}>Suivante</button> : showLab && <button className="btn primary" onClick={openLab}>Ouvrir l’atelier</button>}
    </div>
  </>;
}
