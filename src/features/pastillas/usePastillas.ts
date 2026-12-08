import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import type { Pastilla } from './esquema';
import { listarPastillas } from './repositorio';

/** Pastillas guardadas; se recargan cada vez que la pantalla vuelve a verse. */
export function usePastillas() {
  const [pastillas, setPastillas] = useState<Pastilla[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      listarPastillas(obtenerBase()).then(setPastillas);
    }, []),
  );

  return pastillas;
}
