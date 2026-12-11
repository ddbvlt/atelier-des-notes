import { describe, expect, it } from 'vitest';
import { describe as readScene, intervalName, noteName, parseNote, pitchClass, QUALITIES, ROOTS, spell, triad, arpChord } from './music';
import { encodeMidi } from '../components/midi';
import { completed } from './progress';
import { labScene, newLab, solvedChallenges } from '../components/Lab';
import { newQuiz, quizScene } from '../components/Quiz';

describe('Intervalles écrits', () => {
  it.each([
    ['C4','D#4','seconde augmentée',2,3],
    ['F4','G#4','seconde augmentée',2,3],
    ['C4','Eb4','tierce mineure',3,3],
    ['C4','G4','quinte juste',5,7],
    ['B4','C5','seconde mineure',2,1],
    ['E4','C4','tierce majeure',3,4],
  ])('%s → %s est une %s', (low,high,label,number,semis) => {
    expect(intervalName(parseNote(low),parseNote(high))).toEqual({label,number,semis});
  });

  it('conserve les noms enharmoniques et les double altérations', () => {
    expect(spell(61,'#').str).toBe('C#4');
    expect(spell(61,'b').str).toBe('Db4');
    expect(parseNote('Gx4').midi).toBe(parseNote('A4').midi);
    expect(parseNote('Ebb5').accidental).toBe(-2);
  });
});

describe('Triades et renversements', () => {
  it('écrit la♭ diminué par lettres', () => {
    expect(triad('Ab4','diminué').map(([note])=>noteName(note))).toEqual(['la♭','do♭','mi♭♭']);
  });

  it('conserve les rôles et les classes de hauteur dans les 144 configurations', () => {
    for (const root of ROOTS) for (const quality of QUALITIES) for (const position of [0,1,2] as const) {
      const chord = triad(root,quality,position);
      expect(chord[0][1]).toBe(position);
      expect(chord.map(([note])=>pitchClass(note.midi)).sort()).toEqual(triad(root,quality).map(([note])=>note.pc).sort());
      expect(labScene({type:'triades',root,quality,position},[]).notes.every(item=>item.note.midi>=60 && item.note.midi<=83)).toBe(true);
    }
    expect(readScene({notes:arpChord(triad('C4','majeur',1)),legend:[]}).sub).toContain('1er renversement');
  });
});

describe('Lecture, ateliers et progression', () => {
  it('encode une piste de type 0 à 120 BPM', () => {
    const bytes = encodeMidi(arpChord(triad('C4','majeur')));
    const midi = new DataView(bytes.buffer);
    expect([...bytes.slice(0,4)]).toEqual([0x4d,0x54,0x68,0x64]);
    expect(midi.getUint16(8)).toBe(0);
    expect(midi.getUint16(10)).toBe(1);
    expect(midi.getUint16(12)).toBe(480);
    expect(midi.getUint32(18)).toBe(bytes.length-22);
    expect([...bytes.slice(22,29)]).toEqual([0,255,81,3,7,161,32]);
  });

  it('valide seulement après les étapes distinctes, les trois défis et quatre bonnes réponses', () => {
    const entry = {seen:[0,1,2],challenges:[0,1,2],best:4};
    expect(completed(entry,3)).toBe(true);
    expect(completed({...entry,seen:[0,0,2]},3)).toBe(false);
    expect(completed({...entry,challenges:[0,1]},3)).toBe(false);
    expect(completed({...entry,best:3},3)).toBe(false);
  });

  it('reconnaît le défi chromatique et masque les bonnes réponses', () => {
    expect(solvedChallenges(newLab('demi-tons'))).toEqual([false,false,true]);
    for (const type of ['demi-tons','intervalles','triades'] as const) {
      const quiz = newQuiz(type);
      expect(quiz.questions).toHaveLength(5);
      expect(quiz.questions.filter(item=>item.view)).toHaveLength(2);
      expect(quizScene(quiz,[]).blind).toBe(true);
      expect(quizScene({...quiz,responses:[quiz.questions[0].answer]},[]).blind).toBe(false);
    }
  });
});
