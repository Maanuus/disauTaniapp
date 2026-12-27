import * as Crypto from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';
import { aIsoLocal } from '@/utils/fechas';

import type { Medicion } from './esquema';
import { nuevaMedicion, type Borrador } from './logica';
import {
  borrarMedicion,
  insertarMedicion,
  listarMediciones,
} from './repositorio';

/** Mediciones guardadas; se recargan al volver a la pantalla. */
export function useMediciones() {
  const mostrar = useToast();
  const [lista, setLista] = useState<Medicion[] | null>(null);

  const recargar = useCallback(async () => {
    try {
      setLista(await listarMediciones(obtenerBase()));
    } catch {
      setLista(null);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  const deshacer = async (id: string) => {
    try {
      await borrarMedicion(obtenerBase(), id, aIsoLocal(new Date()));
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Guarda una medición nueva; devuelve si se pudo, para limpiar el formulario. */
  const anotar = async (borrador: Borrador): Promise<boolean> => {
    const id = Crypto.randomUUID();
    try {
      await insertarMedicion(
        obtenerBase(),
        nuevaMedicion(id, borrador, new Date()),
      );
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
      return false;
    }
    await recargar();
    mostrar({
      message: 'Medición guardada',
      actionLabel: 'Deshacer',
      onAction: () => deshacer(id),
    });
    return true;
  };

  return { lista, anotar };
}
