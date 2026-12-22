import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import type { Episodio } from './esquema';
import { listarEpisodios } from './repositorio';

/** Episodios guardados; `null` mientras no se puedan leer. Se recargan cada vez que la pantalla vuelve a verse. */
export function useEpisodios() {
  const [episodios, setEpisodios] = useState<Episodio[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setEpisodios(await listarEpisodios(obtenerBase()));
        } catch {
          setEpisodios(null);
        }
      };
      cargar();
    }, []),
  );

  return episodios;
}
