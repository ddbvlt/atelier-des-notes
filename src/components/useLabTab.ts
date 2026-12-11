import { useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { $activeTab, setNoteHandler, type NoteHandler } from '../lib/store';

/**
 * Pendant que l'onglet « Expérimenter » est actif, l'atelier reçoit les clics
 * faits sur l'horloge, le clavier ou le piano roll.
 */
export function useLabTab(owner: string, handler: NoteHandler | null, deps: unknown[]) {
  const tab = useStore($activeTab);
  const active = tab === 'experimenter';
  useEffect(() => {
    if (!active) return;
    setNoteHandler(owner, handler);
    return () => setNoteHandler(owner, null);
  }, [active, ...deps]);
  return active;
}
