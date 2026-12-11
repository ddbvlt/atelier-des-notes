import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $scene } from '../lib/store';
import { emptyScene } from '../lib/scene';

/**
 * Scène courante. Avant le montage, renvoie la scène vide (celle du HTML généré au build),
 * même si un autre îlot a déjà rempli le store : évite les erreurs d'hydratation.
 */
export function useScene() {
  const scene = useStore($scene);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? scene : emptyScene;
}
