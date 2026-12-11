import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $progress, initProgress } from '../lib/progress';

/**
 * Progression lue dans le navigateur. Renvoie un objet vide tant que le composant
 * n'est pas monté, pour que le premier rendu corresponde au HTML généré au build.
 */
export function useProgress() {
  const progress = useStore($progress);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    initProgress();
    setMounted(true);
  }, []);
  return mounted ? progress : {};
}
