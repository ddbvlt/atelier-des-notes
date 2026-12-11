import { atom } from 'nanostores';
import type { CollectionEntry } from 'astro:content';
import type { MusicScene } from './music';

export type Lesson = CollectionEntry<'lessons'>['data'];
export const scene = atom<MusicScene | null>(null);
export const playRequest = atom(0);
export const requestPlayback = () => playRequest.set(playRequest.get()+1);
