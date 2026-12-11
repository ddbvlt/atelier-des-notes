import type { KeyboardEvent, ReactNode, SVGProps } from 'react';
import type { MusicEvent } from '../lib/music';

export type ViewProps = { notes: MusicEvent[]; sounding: ReadonlySet<number>; onPick: (pitch: number) => void };
export const color = (role: number) => `var(--r${role})`;
export const foreground = (role: number) => role === 1 ? 'white' : 'var(--ink)';

export function NoteTarget({label, pitch, onPick, children, ...props}: SVGProps<SVGGElement> & {label: string; pitch:number; onPick:ViewProps['onPick']; children:ReactNode}) {
  function onKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onPick(pitch);
  }
  return <g {...props} role="button" tabIndex={0} aria-label={`Écouter ${label}`} onClick={() => onPick(pitch)} onKeyDown={onKeyDown}>{children}</g>;
}
