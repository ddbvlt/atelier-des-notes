import { intervalName, isBlack, noteName, pair, parseNote, QUALITIES, ROOTS, spell, triad, arpChord, WHITE_ROOTS, type MusicScene, type Note, type Position, type Quality } from '../lib/music';

type PairLab = { type:'demi-tons' | 'intervalles'; first:Note; second:Note | null; preference:'#' | 'b'; message?:string };
type ChordLab = { type:'triades'; root:string; quality:Quality; position:Position };
export type LabState = PairLab | ChordLab;
export type Activity = LabState['type'];

export function newLab(type:Activity): LabState {
  if (type === 'triades') return {type, root:'C4', quality:'majeur', position:0};
  return {type, first:parseNote(type === 'demi-tons' ? 'E4' : 'C4'), second:parseNote(type === 'demi-tons' ? 'G4' : 'E4'), preference:'#'};
}

export function pickLab(state:LabState, pitch:number): LabState {
  if (state.type === 'triades' || pitch < 60 || pitch > 83) return state;
  if (state.type === 'demi-tons') {
    return state.second ? {...state, first:spell(pitch), second:null} : {...state, second:spell(pitch)};
  }
  if (pitch <= state.first.midi) return {...state,message:`Choisis une note plus aiguë que ${noteName(state.first)}.`};
  return {...state, second:spell(pitch,state.preference), message:''};
}

export function labScene(state:LabState, legend:string[]): MusicScene {
  if (state.type === 'triades') {
    const chord = triad(state.root,state.quality,state.position);
    const voicing = chord.some(([note]) => note.midi > 83) ? triad(state.root.replace(/4$/,'3'),state.quality,state.position) : chord;
    return {notes:arpChord(voicing),legend};
  }
  return {notes:pair(state.first,state.second),legend,caption: state.second ? undefined : {main:noteName(state.first),sub:'Choisis la note d’arrivée'}};
}

const CHALLENGES: Record<Activity,string[]> = {
  'demi-tons':['Deux touches blanches séparées par un demi-ton','Un ton entre deux touches noires','Un ton et demi, soit trois demi-tons'],
  intervalles:['Une tierce majeure à partir de ré','Une tierce mineure à partir de fa','Une seconde augmentée, depuis la note de ton choix'],
  triades:['Un accord mineur sur trois touches blanches','L’accord diminué sur trois touches blanches','Un autre accord augmenté avec le même triangle que do augmenté'],
};

export function solvedChallenges(state:LabState) {
  if (state.type === 'triades') {
    const white = triad(state.root,state.quality).every(([note]) => !isBlack(note.pc));
    return [white && state.quality === 'mineur', white && state.quality === 'diminué', state.quality === 'augmenté' && [4,8].includes(parseNote(state.root).pc)];
  }
  if (!state.second || state.message) return [false,false,false];
  const {first,second} = state;
  const distance = Math.abs(first.midi-second.midi);
  if (state.type === 'demi-tons') return [distance === 1 && !isBlack(first.pc) && !isBlack(second.pc), distance === 2 && isBlack(first.pc) && isBlack(second.pc), distance === 3];
  const {label} = intervalName(first,second);
  return [first.str === 'D4' && label === 'tierce majeure', first.str === 'F4' && label === 'tierce mineure', label === 'seconde augmentée'];
}

function Choices<T extends string | number>({label, values, active, onChange, format}: {label:string; values:readonly T[]; active:T; onChange:(value:T)=>void; format:(value:T)=>string}) {
  return <div>
    <div className="field-label">{label}</div>
    <div className="chips" role="group" aria-label={label}>{values.map(value => <button key={value} type="button" className="chip" aria-pressed={value === active} onClick={() => onChange(value)}>{format(value)}</button>)}</div>
  </div>;
}

export default function Lab({state, done, change, openQuiz}: {state:LabState; done:number[]; change:(state:LabState)=>void; openQuiz:()=>void}) {
  const labels = ['Fondamentale','1er renversement','2e renversement'];
  return <>
    <h2>Expérimenter</h2>
    {state.type === 'triades' ? <>
      <p>Choisis une fondamentale et une qualité. Change de fondamentale pour faire tourner le triangle. Renverse l’accord et compare l’horloge avec la portée.</p>
      <Choices label="Fondamentale" values={ROOTS} active={state.root} onChange={root=>change({...state,root})} format={root=>noteName(parseNote(root))}/>
      <Choices label="Qualité" values={QUALITIES} active={state.quality} onChange={quality=>change({...state,quality})} format={value=>value}/>
      <Choices<Position> label="Position" values={[0,1,2]} active={state.position} onChange={position=>change({...state,position})} format={value=>labels[value]}/>
    </> : state.type === 'intervalles' ? <>
      <p>Choisis la note grave, puis une note plus aiguë dans la scène. Essaie les deux écritures d’une touche noire et compare le nom de l’intervalle.</p>
      <Choices label="Note grave" values={WHITE_ROOTS} active={state.first.str} format={value=>noteName(parseNote(value))} onChange={value=>{
        const first = parseNote(value);
        change({...state,first,second:state.second && state.second.midi>first.midi ? state.second : null,message:''});
      }}/>
      <Choices<'#' | 'b'> label="Écriture des touches noires" values={['#','b']} active={state.preference} format={value=>value === '#' ? 'Avec ♯' : 'Avec ♭'} onChange={preference=>change({...state,preference,second:state.second ? spell(state.second.midi,preference) : null,message:''})}/>
      {state.message && <p className="small muted" role="status">{state.message}</p>}
    </> : <>
      <p>Choisis deux touches pour tracer un trajet. Déplace ensuite la note d’arrivée d’un demi-ton, ou sélectionne deux nouvelles notes.</p>
      <div className="nav-row">{[-1,1].map(delta => <button key={delta} className="btn" disabled={!state.second} onClick={() => {
        if (state.second) change({...state,second:spell(Math.min(83,Math.max(60,state.second.midi+delta)))});
      }}>{delta < 0 ? '−' : '+'} 1 demi-ton</button>)}</div>
    </>}
    <ul className="challenges" aria-label="Trois défis de manipulation">
      {CHALLENGES[state.type].map((challenge,index) => <li key={challenge} className={done.includes(index) ? 'done' : ''}>
        <span className="box" aria-hidden="true">{done.includes(index) ? '✓' : ''}</span><span>{challenge}{done.includes(index) && <span className="sr-only"> · réussi</span>}</span>
      </li>)}
    </ul>
    <div className="nav-row"><button className="btn primary" onClick={openQuiz}>Passer au quiz</button></div>
  </>;
}
