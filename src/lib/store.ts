/**
 * État partagé entre les îlots d'une même page (nanostores).
 */
import { atom } from 'nanostores';
import { emptyScene, type Scene } from './scene';

/** Notes montrées par les quatre vues. */
export const $scene = atom<Scene>(emptyScene);

/** Position de la tête de lecture, en temps (null = à l'arrêt). */
export const $playhead = atom<number | null>(null);

/** Hauteurs MIDI qui sonnent en ce moment (anneaux sur l'horloge et le clavier). */
export const $sounding = atom<number[]>([]);

export type AudioStatus = 'idle' | 'loading' | 'sampler' | 'synth';
export const $audioStatus = atom<AudioStatus>('idle');

/** Onglet actif de la leçon : decouvrir | experimenter | jouer. */
export type Tab = 'decouvrir' | 'experimenter' | 'jouer';
export const $activeTab = atom<Tab>('decouvrir');

/**
 * Qui réagit aux clics sur les vues ? Par défaut, un clic joue la note.
 * Un atelier peut prendre la main (et la rendre) avec setNoteHandler.
 */
export type NoteHandler = (midi: number) => void;
export const $noteHandler = atom<{ owner: string; fn: NoteHandler } | null>(null);

export function setNoteHandler(owner: string, fn: NoteHandler | null) {
  const cur = $noteHandler.get();
  if (fn) $noteHandler.set({ owner, fn });
  else if (cur?.owner === owner) $noteHandler.set(null);
}

import type { RhythmSpec } from './rythme';

/** Ce que montre la frise du rythme (leçons de rythme). */
export const $rhythm = atom<RhythmSpec | null>(null);

/** Position de lecture sur la frise : ligne et temps (null = à l'arrêt). */
export const $rhythmPos = atom<{ row: number; beat: number } | null>(null);

/** Tapes de l'élève posées sur la frise : position en temps, et si elles tombent avec la pulsation. */
export const $taps = atom<{ beat: number; ok: boolean }[]>([]);

/** Qui reçoit une tape faite sur la frise (un atelier). */
export const $tapHandler = atom<(() => void) | null>(null);
