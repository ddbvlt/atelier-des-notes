import { useStore } from '@nanostores/react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { describe, type MusicScene, type View } from '../lib/music';
import { playRequest, scene } from '../lib/scene';
import { audioNow, BEAT, playNote, prepareAudio, stopNotes } from './audio';
import Clock from './Clock';
import Keyboard from './Keyboard';
import PianoRoll from './PianoRoll';
import Staff from './Staff';
import { downloadMidi } from './midi';
import { color } from './views';

const ChromeClock = memo(Clock);
const ChromeStaff = memo(Staff);
const ChromeKeys = memo(Keyboard);
const EMPTY = new Set<number>();
const VIEWS: [View, string, string][] = [['clock','Horloge','clockv'],['staff','Portée',''],['keys','Clavier','wide'],['roll','Piano roll','wide']];

export default function Scene({initial, slug, onPick}: {initial:MusicScene; slug:string; onPick: (pitch:number)=>void}) {
  const active = useStore(scene) ?? initial;
  const [sounding, setSounding] = useState<ReadonlySet<number>>(EMPTY);
  const [beat, setBeat] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const [playing, setPlaying] = useState(false);
  const generation = useRef(0);
  const frame = useRef(0);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlaying = useRef(false);

  const stop = useCallback(() => {
    generation.current++;
    cancelAnimationFrame(frame.current);
    if (previewTimer.current) clearTimeout(previewTimer.current);
    stopNotes();
    isPlaying.current = false;
    setPlaying(false);
    setBeat(null);
    setSounding(EMPTY);
  }, []);

  useEffect(() => {
    if (isPlaying.current) stop();
    setStatus('');
  }, [active, stop]);

  useEffect(() => () => {
    generation.current++;
    cancelAnimationFrame(frame.current);
    if (previewTimer.current) clearTimeout(previewTimer.current);
    stopNotes();
  }, []);

  const play = useCallback(async () => {
    if (!active.notes.length) return;
    stop();
    const token = generation.current;
    isPlaying.current = true;
    setPlaying(true);
    const ready = await prepareAudio();
    if (token !== generation.current) return;
    if (!ready) {
      stop();
      setStatus('Le son est indisponible dans ce navigateur.');
      return;
    }
    setStatus('Lecture en cours.');
    const start = audioNow() + .04;
    const events = [...active.notes].sort((a,b) => a.start-b.start);
    const end = Math.max(...events.map(item => item.start + item.duration));
    let next = 0;
    let last = '';
    function tick() {
      const now = audioNow();
      const time = Math.max(0, (now-start)/BEAT);
      while (next < events.length && start + events[next].start*BEAT <= now + .065) {
        const event = events[next++];
        playNote(event.note.midi, Math.max(now+.005, start+event.start*BEAT), event.duration*BEAT, .60);
      }
      if (time >= end) {
        isPlaying.current = false;
        setPlaying(false);
        setBeat(null);
        setSounding(EMPTY);
        setStatus('Lecture terminée.');
        return;
      }
      const pitches = events.filter(item => time >= item.start && time < item.start+item.duration).map(item => item.note.midi);
      const signature = pitches.join(',');
      if (signature !== last) {
        setSounding(new Set(pitches));
        last = signature;
      }
      setBeat(time);
      frame.current = requestAnimationFrame(tick);
    }
    tick();
  }, [active, stop]);

  useEffect(() => playRequest.listen(() => { void play(); }), [play]);

  const pick = useCallback(async (pitch: number) => {
    stop();
    onPick(pitch);
    const token = generation.current;
    const ready = await prepareAudio();
    if (token !== generation.current) return;
    if (!ready) {
      setStatus('Le son est indisponible dans ce navigateur.');
      return;
    }
    setStatus('');
    playNote(pitch, audioNow()+.02, .38);
    setSounding(new Set([pitch]));
    previewTimer.current = setTimeout(() => setSounding(EMPTY), 410);
  }, [onPick, stop]);

  const readout = active.blind ? {main:'À toi de jouer', sub:'Écoute ou observe l’indice disponible'} : describe(active);
  const props = {notes:active.notes, sounding, onPick:pick};
  return <section className="scene" aria-label="Scène musicale">
    <div className="scene-bar">
      <div className="readout" aria-live="polite"><small>{readout.sub}</small>{readout.main}</div>
      <button className="btn primary" onClick={play} disabled={!active.notes.length}>▶ Écouter</button>
      <button className="btn" onClick={() => { stop(); setStatus('Lecture arrêtée.'); }} disabled={!playing}>Arrêter</button>
      {!active.blind && <button className="btn" aria-label="Télécharger le MIDI" onClick={() => downloadMidi(active.notes, slug)} disabled={!active.notes.length}>MIDI</button>}
    </div>
    <div className="views">
      {VIEWS.map(([key,label,klass]) => {
        const hidden = active.show && !active.show.includes(key);
        return <div key={key} className={`view ${klass} ${hidden ? 'masked' : ''}`}>
          <span className="vlabel">{label}</span>
          {hidden ? <div className={`mask ${key}`} aria-label={`${label} masqué pendant cet exercice`}>?</div> :
            key === 'clock' ? <ChromeClock {...props}/> :
            key === 'staff' ? <ChromeStaff {...props}/> :
            key === 'keys' ? <ChromeKeys {...props}/> : <PianoRoll {...props} beat={beat}/>}
        </div>;
      })}
    </div>
    {!active.blind && <div className="legend">{active.legend.map((label, role) => <span key={label}><i style={{background:color(role)}}/>{label}</span>)}</div>}
    <div role="status" className="hint">{status || 'Clique sur une note dans l’une des quatre vues pour l’entendre.'}</div>
  </section>;
}
