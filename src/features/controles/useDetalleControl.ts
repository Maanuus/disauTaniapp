import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';

import { obtenerBase } from '@/db/cliente';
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
    guardar: (borrador: Borrador & { dia: string }) =>
      id === NUEVO
        ? insertarControl(
            obtenerBase(),
            nuevoControl(Crypto.randomUUID(), borrador, new Date()),
          )
        : actualizarControl(obtenerBase(), id, aCambios(borrador, new Date())),
    borrar: () => borrarControl(obtenerBase(), id, aIsoLocal(new Date())),
  };
}
