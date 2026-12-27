import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';

import { obtenerBase } from '@/db/cliente';
import {
  pedirPermisoConExplicacion,
  reconstruirRecordatorios,
} from '@/features/recordatorios/notificaciones';
import { aIsoLocal } from '@/utils/fechas';

import type { Control } from './esquema';
import { aCambios, nuevoControl, type Borrador } from './logica';
import {
  actualizarControl,
  borrarControl,
  insertarControl,
  obtenerControl,
} from './repositorio';

/** Id de la ruta para crear uno: `/controles/nuevo`. */
export const NUEVO = 'nuevo';

/** Un control para editar: `undefined` mientras carga, `null` si no existe. */
export function useDetalleControl(id: string) {
  const [control, setControl] = useState<Control | null | undefined>();

  useEffect(() => {
    if (id !== NUEVO) obtenerControl(obtenerBase(), id).then(setControl);
  }, [id]);

  return {
    control,
    /** Devuelve `false` si se guardó pero no se pudieron programar sus avisos. */
    guardar: async (borrador: Borrador & { dia: string }) => {
      const ahora = new Date();
      if (id === NUEVO) {
        await insertarControl(
          obtenerBase(),
          nuevoControl(Crypto.randomUUID(), borrador, ahora),
        );
      } else {
        await actualizarControl(obtenerBase(), id, aCambios(borrador, ahora));
      }
      await pedirPermisoConExplicacion().catch(() => undefined);
      return actualizarAvisos();
    },
    borrar: async () => {
      await borrarControl(obtenerBase(), id, aIsoLocal(new Date()));
      return actualizarAvisos();
    },
  };
}

/** Aparte de guardar: si falla, el control ya quedó y no hay que repetirlo. */
async function actualizarAvisos(): Promise<boolean> {
  try {
    await reconstruirRecordatorios();
    return true;
  } catch {
    return false;
  }
}
