import type { Sampler } from 'tone';

export const BEAT = 0.5;
type Voice = { oscillator: OscillatorNode; gain: GainNode };
const voices = new Set<Voice>();
let context: AudioContext | undefined;
let sampler: Sampler | undefined;
let loading = false;
let resumed = false;

export async function prepareAudio() {
  const Audio = window.AudioContext ?? (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Audio) return false;
  try {
    context ??= new Audio();
    if (!loading) {
      loading = true;
      const nativeContext = context;
      void import('tone').then(tone => {
        tone.setContext(nativeContext);
        return tone.start().then(() => {
          resumed = true;
          sampler = new tone.Sampler({
            urls:{C4:'C4.mp3', 'D#4':'Ds4.mp3', 'F#4':'Fs4.mp3', A4:'A4.mp3', C5:'C5.mp3', 'D#5':'Ds5.mp3', 'F#5':'Fs5.mp3', A5:'A5.mp3'},
            baseUrl:'https://tonejs.github.io/audio/salamander/', release:0.35,
          }).toDestination();
        });
      }).catch(() => { /* Le synthétiseur prend le relais. */ });
    }
    if (context.state !== 'running') await context.resume();
    return context.state === 'running';
  } catch {
    return false;
  }
}

export function audioNow() {
  return context?.currentTime ?? 0;
}

export function playNote(midi: number, when: number, duration: number, velocity = .64) {
  if (!context) return;
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  if (sampler?.loaded && resumed) {
    sampler.triggerAttackRelease(frequency, duration, when, velocity);
    return;
  }
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  const level = Math.max(.001, velocity * .19);
  gain.gain.setValueAtTime(.0001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + .018);
  gain.gain.exponentialRampToValueAtTime(level * .4, when + Math.min(.13, duration / 2));
  gain.gain.exponentialRampToValueAtTime(.0001, when + duration + .12);
  oscillator.connect(gain).connect(context.destination);
  const voice = {oscillator, gain};
  voices.add(voice);
  oscillator.onended = () => { voices.delete(voice); oscillator.disconnect(); gain.disconnect(); };
  oscillator.start(when);
  oscillator.stop(when + duration + .13);
}

export function stopNotes() {
  if (!context) return;
  const now = context.currentTime;
  sampler?.releaseAll(now);
  for (const {oscillator, gain} of voices) {
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(.0001, now, .006);
    oscillator.stop(now + .03);
  }
  voices.clear();
}
