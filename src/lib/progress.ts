import { atom } from 'nanostores';

export type Progress = { seen: number[]; challenges: number[]; best: number };
const KEY = 'atelier-des-notes-v2';
const empty: Progress = {seen:[], challenges:[], best:0};
export const progress = atom<Record<string, Progress>>({});
let loaded = false;

export function loadProgress() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Partial<Progress> & { seen?: number[] | number }>;
    progress.set(Object.fromEntries(Object.entries(stored).map(([id, record]) => {
      const seen = Array.isArray(record.seen) ? record.seen : Array.from({length: Number(record.seen) || 0}, (_,index) => index);
      const challenges = Array.isArray(record.challenges) ? record.challenges : [];
      return [id,{seen, challenges, best:Number(record.best) || 0}];
    })));
  } catch { /* La navigation reste utilisable quand le stockage est indisponible. */ }
}

export function recordProgress(id: string, update: (entry: Progress) => Progress) {
  loadProgress();
  const all = progress.get();
  const updated = {...all, [id]:update(all[id] ?? empty)};
  progress.set(updated);
  try { localStorage.setItem(KEY, JSON.stringify(updated)); } catch { /* Progression conservée en mémoire. */ }
}

export function completed(entry: Progress | undefined, steps: number) {
  return Boolean(entry && Array.from({length:steps}, (_,index) => index).every(index => entry.seen.includes(index)) && [0,1,2].every(index => entry.challenges.includes(index)) && entry.best >= 4);
}
