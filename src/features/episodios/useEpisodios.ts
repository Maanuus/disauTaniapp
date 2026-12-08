import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import type { Episodio } from './esquema';
import { listarEpisodios } from './repositorio';

/** Episodios guardados; se recargan cada vez que la pantalla vuelve a verse. */
export function useEpisodios() {
  const [episodios, setEpisodios] = useState<Episodio[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      listarEpisodios(obtenerBase()).then(setEpisodios);
    }, []),
  );

  return episodios;
}
