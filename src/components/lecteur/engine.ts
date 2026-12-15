/**
 * Lecture d'un morceau entier : planification des notes par petites tranches,
 * pause, reprise, saut, vitesse, pistes coupées.
 */
import { ensureAudio, stopAll, triggerAt } from '../audio';
import type { Song } from '../../lib/smf';

interface Flat {
  midi: number;
  start: number;
  dur: number;
  track: number;
}

export class Engine {
  private flat: Flat[] = [];
  private next = 0;
  private t0 = 0;
  private offset = 0;
  private timer = 0;
  private ctx: AudioContext | null = null;
  playing = false;
  rate = 1;
  muted = new Set<number>();
  onEnd: (() => void) | null = null;

  constructor(public song: Song) {
    song.tracks.forEach((t, track) => {
      if (t.isDrum) return; // le piano ne sait pas jouer la batterie
      for (const n of t.notes) this.flat.push({ midi: n.midi, start: n.start, dur: n.dur, track });
    });
    this.flat.sort((a, b) => a.start - b.start);
  }

  /** Position dans le morceau, en secondes. */
  position(): number {
    if (!this.playing || !this.ctx) return this.offset;
    return this.offset + (this.ctx.currentTime - this.t0) * this.rate;
  }

  play() {
    const ctx = ensureAudio();
    if (!ctx) return;
    this.ctx = ctx;
    if (this.offset >= this.song.duration - 0.05) this.offset = 0;
    stopAll();
    this.t0 = ctx.currentTime + 0.08;
    this.next = this.flat.findIndex((n) => n.start >= this.offset - 1e-6);
    if (this.next < 0) this.next = this.flat.length;
    this.playing = true;
    this.pump();
  }

  private pump = () => {
    if (!this.playing || !this.ctx) return;
    const now = this.position();
    const horizon = now + 0.35 * this.rate;
    while (this.next < this.flat.length && this.flat[this.next].start < horizon) {
      const n = this.flat[this.next++];
      if (this.muted.has(n.track)) continue;
      const when = this.t0 + (n.start - this.offset) / this.rate;
      triggerAt(n.midi, Math.max(when, this.ctx.currentTime + 0.005), Math.max(0.05, n.dur / this.rate));
    }
    if (now >= this.song.duration + 0.3) {
      this.pause();
      this.offset = this.song.duration;
      this.onEnd?.();
      return;
    }
    this.timer = window.setTimeout(this.pump, 60);
  };

  pause() {
    if (this.playing) this.offset = Math.min(this.position(), this.song.duration);
    this.playing = false;
    window.clearTimeout(this.timer);
    stopAll();
  }

  seek(t: number) {
    const was = this.playing;
    this.pause();
    this.offset = Math.max(0, Math.min(t, this.song.duration));
    if (was) this.play();
  }

  setRate(r: number) {
    const was = this.playing;
    this.pause();
    this.rate = r;
    if (was) this.play();
  }

  setMuted(track: number, muted: boolean) {
    if (muted) this.muted.add(track);
    else this.muted.delete(track);
  }

  dispose() {
    this.pause();
    this.onEnd = null;
  }
}
