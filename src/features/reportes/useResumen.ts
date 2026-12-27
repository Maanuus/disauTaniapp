import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';
import { listarControles } from '@/features/controles/repositorio';
import { listarEpisodios } from '@/features/episodios/repositorio';
import { listarMediciones } from '@/features/mediciones/repositorio';

import type { DatosResumen } from './VistaResumen';

/** `undefined` cargando, `null` si no se pudo leer. Se recarga al volver. */
export function useResumen() {
  const [datos, setDatos] = useState<DatosResumen | null | undefined>();

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        const base = obtenerBase();
        const [episodios, mediciones, controles] = await Promise.all([
          listarEpisodios(base),
          listarMediciones(base),
          listarControles(base),
        ]);
        setDatos({ episodios, mediciones, controles });
      };
      cargar().catch(() => setDatos(null));
    }, []),
  );

  return datos;
}
