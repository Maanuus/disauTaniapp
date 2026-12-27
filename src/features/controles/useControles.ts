import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import type { Control } from './esquema';
import { listarControles } from './repositorio';

/** Controles guardados; `null` mientras no se puedan leer. Se recargan al volver. */
export function useControles() {
  const [controles, setControles] = useState<Control[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setControles(await listarControles(obtenerBase()));
        } catch {
          setControles(null);
        }
      };
      cargar();
    }, []),
  );

  return controles;
}
