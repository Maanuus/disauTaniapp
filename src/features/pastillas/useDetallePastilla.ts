import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';

import { obtenerBase } from '@/db/cliente';
import {
  pedirPermisoConExplicacion,
  reconstruirRecordatorios,
} from '@/features/recordatorios/notificaciones';

import type { Pastilla } from './esquema';
import { aCambiosPastilla, type BorradorPastilla } from './logica';
import {
  actualizarPastilla,
  borrarPastilla,
  insertarPastilla,
  obtenerPastilla,
} from './repositorio';
import { aIsoLocal } from '@/utils/fechas';

/** Id de la ruta para crear una pastilla nueva. */
export const PASTILLA_NUEVA = 'nueva';

/**
 * Una pastilla para editar: `undefined` mientras carga, `null` si no existe.
 * Con `PASTILLA_NUEVA` no carga nada y `guardar` inserta.
 */
export function useDetallePastilla(id: string) {
  const nueva = id === PASTILLA_NUEVA;
  const [pastilla, setPastilla] = useState<Pastilla | null | undefined>(
    nueva ? null : undefined,
  );

  useEffect(() => {
    if (!nueva) obtenerPastilla(obtenerBase(), id).then(setPastilla);
  }, [id, nueva]);

  return {
    pastilla,
    guardar: async (borrador: BorradorPastilla) => {
      const ahora = new Date();
      const cambios = aCambiosPastilla(borrador, ahora);
      if (cambios === null) throw new Error('Pastilla incompleta');
      if (nueva) {
        await insertarPastilla(obtenerBase(), {
          ...cambios,
          id: Crypto.randomUUID(),
          createdAt: cambios.updatedAt,
          deletedAt: null,
        });
        await pedirPermisoConExplicacion();
      } else {
        await actualizarPastilla(obtenerBase(), id, cambios);
      }
      await reconstruirRecordatorios();
    },
    borrar: async () => {
      await borrarPastilla(obtenerBase(), id, aIsoLocal(new Date()));
      await reconstruirRecordatorios();
    },
  };
}
