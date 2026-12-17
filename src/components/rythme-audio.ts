/**
 * Lecteur de la frise : clics de métronome et mélodie, ligne après ligne,
 * ou en boucle sur la première ligne (atelier).
 */
import { $rhythmPos } from '../lib/store';
import { midiOf, parseNote } from '../lib/music';
import { rowDuration, rowStarts, secondsPerBeat, isStrong, type RhythmSpec } from '../lib/rythme';
import { clickAt, drumAt, ensureAudio, onStopAll, stopAll, triggerAt } from './audio';

let pump = 0;
let raf = 0;
let running: { spec: RhythmSpec; t0: number } | null = null;

function stopRhythm() {
  window.clearInterval(pump);
  cancelAnimationFrame(raf);
  running = null;
  $rhythmPos.set(null);
}
onStopAll(stopRhythm);

/** Arrête la lecture si elle concerne une autre frise que celle affichée. */
export function stopRhythmIfOther(id: string) {
  if (running && running.spec.id !== id) stopRhythm();
}

export function rhythmPlaying() {
  return running !== null;
}

/** Instant (en secondes) depuis le premier temps de la première ligne, ou null à l'arrêt. */
export function rhythmTime(): number | null {
  const c = ensureAudio();
  if (!c || !running) return null;
  return c.currentTime - running.t0;
}

export function playRhythm(spec: RhythmSpec) {
  const c = ensureAudio();
  if (!c || !spec.rows.length) return;
  stopAll();
  const t0 = c.currentTime + 0.15;
  running = { spec, t0 };
  const me = running;
  const starts = rowStarts(spec.rows);
  const last = spec.rows.length - 1;
  const end = starts[last] + rowDuration(spec.rows[last]);
  // Prochain temps à programmer, par ligne.
  const next = spec.rows.map(() => 0);
  const notes = spec.rows.map((r) => [...(r.notes ?? []), ...(r.accompagnement ?? [])].map(([n, start, dur]) => ({ midi: midiOf(parseNote(n)), start, dur })));

  const schedule = () => {
    if (running !== me) return;
    const horizon = c.currentTime + 0.3;
    spec.rows.forEach((row, r) => {
      const spb = secondsPerBeat(row.bpm);
      const base = t0 + starts[r];
      for (;;) {
        const k = next[r];
        if (!spec.loop && k >= row.beats) break;
        const when = base + k * spb;
        if (when > horizon) break;
        if (when >= c.currentTime - 0.02) {
          const inRow = k % row.beats;
          if (row.clic !== false) clickAt(when, isStrong(inRow, row.accent));
          for (const n of notes[r]) if (n.start >= inRow && n.start < inRow + 1) triggerAt(n.midi, when + (n.start - inRow) * spb, n.dur * spb * 0.95);
          const bt = row.batterie;
          if (bt) {
            const p = inRow % bt.longueur;
            for (const kind of ['gc', 'cc', 'ch'] as const)
              for (const o of bt[kind] ?? []) if (o >= p && o < p + 1) drumAt(when + (o - p) * spb, kind);
          }
        }
        next[r] = k + 1;
      }
    });
    if (!spec.loop && c.currentTime > t0 + end + 0.3) stopRhythm();
  };
  schedule();
  pump = window.setInterval(schedule, 50);

  const tick = () => {
    if (running !== me) return;
    const t = c.currentTime - t0;
    let row = 0;
    for (let r = 0; r < starts.length; r++) if (t >= starts[r] - 0.05) row = r;
    const beat = (t - starts[row]) / secondsPerBeat(spec.rows[row].bpm);
    $rhythmPos.set({ row, beat: Math.max(0, beat) });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
