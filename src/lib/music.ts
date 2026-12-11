export const LETTERS = 'CDEFGAB';
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const FRENCH = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
const SIGNS = ['♭♭', '♭', '', '♯', '×'];
const SPELLINGS = ['bb', 'b', '', '#', 'x'];
export const PC_NAMES = ['do','do♯','ré','mi♭','mi','fa','fa♯','sol','la♭','la','si♭','si'];
export const ROOTS = ['C4','Db4','D4','Eb4','E4','F4','F#4','G4','Ab4','A4','Bb4','B4'];
export const WHITE_ROOTS = ['C4','D4','E4','F4','G4','A4','B4'];
export const QUALITIES = ['majeur','mineur','diminué','augmenté'] as const;
export type Quality = typeof QUALITIES[number];
export type Role = 0 | 1 | 2;
export type Position = 0 | 1 | 2;
export type Note = { str: string; letter: number; accidental: number; octave: number; midi: number; pc: number; diatonic: number };
export type EventSpec = [string, Role, number, number];
export type MusicEvent = { note: Note; role: Role; start: number; duration: number };
export type View = 'clock' | 'staff' | 'keys' | 'roll';
export type Caption = { main: string; sub: string };
export type MusicScene = { notes: MusicEvent[]; caption?: Caption; legend: string[]; show?: View[]; blind?: boolean };
export const TRIAD_STEPS: Record<Quality, readonly [number, number]> = { majeur:[4,3], mineur:[3,4], diminué:[3,3], augmenté:[4,4] };
export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12;
export const isBlack = (pc: number) => [1,3,6,8,10].includes(pc);
export const noteName = (note: Note) => FRENCH[note.letter] + SIGNS[note.accidental + 2];
export const accidentalSign = (note: Note) => SIGNS[note.accidental + 2];
export const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export const semisWord = (count: number) => `${count} demi-ton${count > 1 ? 's' : ''}`;

export function parseNote(str: string): Note {
  const parsed = /^([A-G])(bb|b|#|x)?(-?\d+)$/.exec(str);
  if (!parsed) throw new RangeError(`Note invalide · ${str}`);
  const letter = LETTERS.indexOf(parsed[1]);
  const accidental = SPELLINGS.indexOf(parsed[2] ?? '') - 2;
  const octave = Number(parsed[3]);
  const midi = 12 * (octave + 1) + NATURAL[letter] + accidental;
  if (midi < 0 || midi > 127) throw new RangeError(`Note hors de la plage MIDI · ${str}`);
  return { str, letter, accidental, octave, midi, pc: pitchClass(midi), diatonic: letter + 7 * octave };
}

function fromParts(letter: number, accidental: number, octave: number) {
  const symbol = SPELLINGS[accidental + 2];
  if (symbol === undefined) throw new RangeError('Altération au-delà du double dièse ou bémol.');
  return parseNote(`${LETTERS[letter]}${symbol}${octave}`);
}

export function spell(midi: number, preference: '#' | 'b' = '#'): Note {
  const pc = pitchClass(midi);
  const octave = Math.floor(midi / 12) - 1;
  const natural = NATURAL.indexOf(pc);
  if (natural >= 0) return fromParts(natural, 0, octave);
  const accidental = preference === 'b' ? -1 : 1;
  return fromParts(NATURAL.indexOf(pc - accidental), accidental, octave);
}

export function above(base: Note, steps: number, semitones: number) {
  const letter = (base.letter + steps) % 7;
  const octave = base.octave + Math.floor((base.letter + steps) / 7);
  const naturalMidi = 12 * (octave + 1) + NATURAL[letter];
  return fromParts(letter, base.midi + semitones - naturalMidi, octave);
}

export function intervalName(first: Note, second: Note) {
  const [a, b] = first.diatonic <= second.diatonic ? [first, second] : [second, first];
  const number = b.diatonic - a.diatonic + 1;
  const semis = Math.abs(b.midi - a.midi);
  const references = [0, 0, 2, 4, 5, 7, 9, 11, 12];
  const names = ['', 'unisson', 'seconde', 'tierce', 'quarte', 'quinte', 'sixte', 'septième', 'octave'];
  if (number > 8) return { number, semis, label: 'intervalle de plus d’une octave' };
  const difference = (number === 1 ? semis : b.midi - a.midi) - references[number];
  const perfect = [1, 4, 5, 8].includes(number);
  const masculine = number === 1;
  const gender = masculine ? 'é' : 'ée';
  let quality: string;
  if (difference > 0) quality = difference === 1 ? `augment${gender}` : `sur-augment${gender}`;
  else if (difference === 0) quality = perfect ? 'juste' : 'majeure';
  else if (!perfect && difference === -1) quality = 'mineure';
  else quality = difference === (perfect ? -1 : -2) ? `diminu${gender}` : `sous-diminu${gender}`;
  const label = masculine && quality === 'juste' ? 'unisson' : `${names[number]} ${quality}`;
  return { number, semis, label };
}

export function triad(root: string, quality: Quality, inversion: Position = 0): [Note, Role][] {
  const fundamental = parseNote(root);
  const [lower, upper] = TRIAD_STEPS[quality];
  const chord: [Note, Role][] = [[fundamental, 0], [above(fundamental, 2, lower), 1], [above(fundamental, 4, lower + upper), 2]];
  return [...chord.slice(inversion), ...chord.slice(0, inversion).map(([note, role]): [Note, Role] => [fromParts(note.letter, note.accidental, note.octave + 1), role])];
}

export function arpChord(chord: [Note, Role][]): MusicEvent[] {
  return [
    ...chord.map(([note, role], start) => ({note, role, start, duration: 1})),
    ...chord.map(([note, role]) => ({note, role, start: 3, duration: 2})),
  ];
}

export function pair(first: Note, second: Note | null): MusicEvent[] {
  const notes: MusicEvent[] = [{note:first, role:0, start:0, duration:2}];
  if (second) notes.push({note:second, role:1, start:2, duration:2});
  return notes;
}

export function fromSpecs(specs: EventSpec[]): MusicEvent[] {
  return specs.map(([note, role, start, duration]) => ({note:parseNote(note), role, start, duration}));
}

export function distinctNotes(notes: MusicEvent[], key: (note: Note) => string | number) {
  const seen = new Set<string | number>();
  return notes.filter(({note}) => {
    const value = key(note);
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function describe(scene: MusicScene): Caption {
  if (scene.caption) return scene.caption;
  const notes = distinctNotes(scene.notes, note => note.str).sort((a,b) => a.note.midi - b.note.midi || a.note.diatonic - b.note.diatonic);
  if (notes.length === 0) return {main:'Choisis des notes', sub:''};
  if (notes.length === 1) return {main:cap(noteName(notes[0].note)), sub:'Une note'};
  if (notes.length === 2) {
    const [a,b] = notes.map(item => item.note);
    const interval = intervalName(a,b);
    return {main:`${noteName(a)} → ${noteName(b)} · ${semisWord(interval.semis)}`, sub:cap(interval.label)};
  }
  const root = notes.find(item => item.role === 0)?.note;
  const third = notes.find(item => item.role === 1)?.note;
  const fifth = notes.find(item => item.role === 2)?.note;
  if (notes.length === 3 && root && third && fifth) {
    const lower = pitchClass(third.midi - root.midi);
    const upper = pitchClass(fifth.midi - third.midi);
    const quality = QUALITIES.find(key => TRIAD_STEPS[key][0] === lower && TRIAD_STEPS[key][1] === upper);
    if (quality) {
      const position = ['position fondamentale', '1er renversement', '2e renversement'][notes[0].role];
      return {main:`${cap(noteName(root))} ${quality} · ${lower} + ${upper}`, sub:`${notes.map(item => noteName(item.note)).join(' – ')} · ${position}`};
    }
  }
  return {main:notes.map(item => noteName(item.note)).join(' – '), sub:`${notes.length} notes`};
}
