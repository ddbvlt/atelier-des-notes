/**
 * Moteur son : piano échantillonné (Tone.js + échantillons Salamander),
 * avec un petit synthé Web Audio de secours tant que le piano charge ou s'il échoue.
 * Tempo : 1 temps = 0,5 s.
 */
import { $audioStatus, $playhead, $sounding } from '../lib/store';
import type { Scene } from '../lib/scene';

export const BEAT = 0.5;
const SALAMANDER = 'https://tonejs.github.io/audio/salamander/';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
type SamplerLike = {
  triggerAttackRelease: (note: string, dur: number, time: number, vel?: number) => void;
  releaseAll: (time?: number) => void;
};
let sampler: SamplerLike | null = null;
let toFreqName: ((midi: number) => string) | null = null;

interface Voice {
  stop: () => void;
}
const voices = new Set<Voice>();
let timers: number[] = [];
let raf = 0;
let playToken = 0;
/** Identifiant de la scène en cours de lecture (null = aucune). */
let playingSceneId: string | null = null;

function sampleUrls() {
  const urls: Record<string, string> = {};
  for (let oct = 3; oct <= 6; oct++) {
    for (const [name, file] of [['C', 'C'], ['D#', 'Ds'], ['F#', 'Fs'], ['A', 'A']]) {
      if (oct === 6 && name !== 'C') continue;
      urls[`${name}${oct}`] = `${file}${oct}.mp3`;
    }
  }
  return urls;
}

/** À appeler dans un geste de l'utilisateur (clic, touche). */
export function ensureAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
    loadSampler(ctx);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

async function loadSampler(context: AudioContext) {
  $audioStatus.set('loading');
  try {
    const Tone = await import('tone');
    Tone.setContext(context);
    await Tone.start();
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('délai dépassé')), 15000);
      const s = new Tone.Sampler({
        urls: sampleUrls(),
        baseUrl: SALAMANDER,
        release: 1.2,
        onload: () => {
          window.clearTimeout(timeout);
          sampler = s as unknown as SamplerLike;
          toFreqName = (m) => Tone.Frequency(m, 'midi').toNote();
          resolve();
        },
        onerror: (e) => {
          window.clearTimeout(timeout);
          reject(e);
        },
      }).toDestination();
      s.volume.value = -4;
    });
    $audioStatus.set('sampler');
  } catch (e) {
    console.info('Piano échantillonné indisponible, synthé de secours utilisé.', e);
    $audioStatus.set('synth');
  }
}

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Petit synthé : triangle + harmoniques, enveloppe décroissante, passe-bas. */
function synthNote(midi: number, when: number, dur: number) {
  if (!ctx || !master) return;
  const f = freq(midi);
  const env = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.min(5000, f * 6);
  lp.Q.value = 0.4;
  const end = when + dur + 0.6;
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(0.32, when + 0.012);
  env.gain.exponentialRampToValueAtTime(0.12, when + 0.25);
  env.gain.setValueAtTime(0.12, when + Math.max(0.26, dur * 0.8));
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  env.connect(lp).connect(master);
  const oscs = ([['triangle', 1, 1], ['sine', 2, 0.25], ['sine', 3, 0.08]] as const).map(([type, mult, g]) => {
    const o = ctx!.createOscillator();
    const og = ctx!.createGain();
    o.type = type;
    o.frequency.value = f * mult;
    og.gain.value = g;
    o.connect(og).connect(env);
    o.start(when);
    o.stop(end + 0.05);
    return o;
  });
  const voice: Voice = {
    stop: () => {
      const now = ctx!.currentTime;
      env.gain.cancelScheduledValues(now);
      env.gain.setTargetAtTime(0.0001, now, 0.03);
      oscs.forEach((o) => {
        try {
          o.stop(now + 0.15);
        } catch {
          /* déjà arrêté */
        }
      });
    },
  };
  voices.add(voice);
  oscs[0].onended = () => voices.delete(voice);
}

/** Joue une note à un instant précis du contexte audio (secondes). */
export function triggerAt(midi: number, when: number, dur: number) {
  if (sampler && toFreqName) {
    try {
      sampler.triggerAttackRelease(toFreqName(midi), dur, when, 0.8);
      return;
    } catch {
      /* repli sur le synthé */
    }
  }
  synthNote(midi, when, dur);
}

/** Joue une note isolée (clic sur une vue). */
export function playMidi(midi: number, beats = 1.5) {
  const c = ensureAudio();
  if (!c) return;
  triggerAt(midi, c.currentTime + 0.02, beats * BEAT);
  const sounding = new Set($sounding.get());
  sounding.add(midi);
  $sounding.set([...sounding]);
  const t = window.setTimeout(() => {
    $sounding.set($sounding.get().filter((m) => m !== midi));
  }, beats * BEAT * 1000);
  timers.push(t);
}

export function isPlaying() {
  return $playhead.get() !== null;
}

/** Autres lecteurs (la frise du rythme) à arrêter avec le reste. */
const stoppers = new Set<() => void>();
export function onStopAll(fn: () => void) {
  stoppers.add(fn);
}

/** Clic de métronome : plus aigu et plus fort sur un temps fort. */
export function clickAt(when: number, strong: boolean) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 600;
  o.type = 'square';
  o.frequency.value = strong ? 1568 : 1046;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(strong ? 0.42 : 0.2, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + (strong ? 0.07 : 0.05));
  o.connect(hp).connect(g).connect(master);
  o.start(when);
  o.stop(when + 0.09);
}

let noise: AudioBuffer | null = null;
function noiseBuffer(c: AudioContext) {
  if (!noise) {
    noise = c.createBuffer(1, Math.round(c.sampleRate * 0.4), c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noise;
}

/** Batterie synthétisée : grosse caisse, caisse claire, charleston. */
export function drumAt(when: number, kind: 'gc' | 'cc' | 'ch') {
  if (!ctx || !master) return;
  const g = ctx.createGain();
  g.connect(master);
  if (kind === 'gc') {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(140, when);
    o.frequency.exponentialRampToValueAtTime(45, when + 0.14);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.9, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.32);
    o.connect(g);
    o.start(when);
    o.stop(when + 0.35);
    return;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = kind === 'cc' ? 'bandpass' : 'highpass';
  f.frequency.value = kind === 'cc' ? 1900 : 7500;
  const len = kind === 'cc' ? 0.18 : 0.04;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(kind === 'cc' ? 0.7 : 0.16, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + len);
  src.connect(f).connect(g);
  src.start(when);
  src.stop(when + len + 0.02);
  if (kind === 'cc') {
    // Le corps de la caisse claire.
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.frequency.value = 190;
    og.gain.setValueAtTime(0.0001, when);
    og.gain.exponentialRampToValueAtTime(0.3, when + 0.003);
    og.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
    o.connect(og).connect(master);
    o.start(when);
    o.stop(when + 0.1);
  }
}

/** Retard entre l'instant programmé et le son entendu (secondes), quand le navigateur le donne. */
export function outputLatency(): number {
  if (!ctx) return 0;
  const c = ctx as AudioContext & { outputLatency?: number };
  return (c.outputLatency ?? 0) || c.baseLatency || 0;
}

/** Arrête tout : notes en cours, notes programmées, tête de lecture. */
export function stopAll() {
  stoppers.forEach((f) => f());
  playToken++;
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
  cancelAnimationFrame(raf);
  voices.forEach((v) => v.stop());
  voices.clear();
  try {
    sampler?.releaseAll();
  } catch {
    /* rien */
  }
  $playhead.set(null);
  $sounding.set([]);
  playingSceneId = null;
}

/**
 * Appelé quand la scène affichée change : arrête la lecture seulement si elle
 * concerne une autre scène. Une scène publiée puis jouée aussitôt continue,
 * et les notes isolées jouées au clic ne sont pas coupées.
 */
export function stopIfOtherScene(sceneId: string) {
  if (playingSceneId !== null && playingSceneId !== sceneId) stopAll();
}

/** Joue la scène du début à la fin, avec tête de lecture et anneaux. */
export function playScene(scene: Scene, onEnd?: () => void) {
  const c = ensureAudio();
  if (!c || !scene.notes.length) return;
  stopAll();
  playingSceneId = scene.id;
  const token = playToken;
  const t0 = c.currentTime + 0.12;
  const length = scene.notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0);
  const sounding = new Map<number, number>();
  const pushSounding = () => $sounding.set([...sounding.entries()].filter(([, k]) => k > 0).map(([m]) => m));

  for (const n of scene.notes) {
    const when = t0 + n.start * BEAT;
    const lead = Math.max(0, (when - c.currentTime - 0.1) * 1000);
    timers.push(
      window.setTimeout(() => {
        if (token !== playToken) return;
        triggerAt(n.midi, Math.max(when, c.currentTime + 0.005), n.dur * BEAT);
      }, lead),
    );
    timers.push(
      window.setTimeout(() => {
        if (token !== playToken) return;
        sounding.set(n.midi, (sounding.get(n.midi) ?? 0) + 1);
        pushSounding();
      }, (when - c.currentTime) * 1000),
    );
    timers.push(
      window.setTimeout(() => {
        if (token !== playToken) return;
        sounding.set(n.midi, (sounding.get(n.midi) ?? 1) - 1);
        pushSounding();
      }, (when + n.dur * BEAT - c.currentTime) * 1000),
    );
  }

  const tick = () => {
    if (token !== playToken) return;
    const beats = (c.currentTime - t0) / BEAT;
    if (beats >= length + 0.1) {
      playingSceneId = null;
      $playhead.set(null);
      $sounding.set([]);
      onEnd?.();
      return;
    }
    $playhead.set(Math.max(0, beats));
    raf = requestAnimationFrame(tick);
  };
  $playhead.set(0);
  raf = requestAnimationFrame(tick);
}
