import { useEffect, useState } from 'react';

import { obtenerBase } from '@/db/cliente';
import { aIsoLocal } from '@/utils/fechas';

import type { Medicion } from './esquema';
import { aCambios, type Borrador } from './logica';
import {
  actualizarMedicion,
  borrarMedicion,
  obtenerMedicion,
} from './repositorio';

/** Una medición para corregir: `undefined` mientras carga, `null` si no existe. */
export function useDetalleMedicion(id: string) {
  const [medicion, setMedicion] = useState<Medicion | null | undefined>();

  useEffect(() => {
    obtenerMedicion(obtenerBase(), id).then(setMedicion);
  }, [id]);

  return {
    medicion,
    guardar: (borrador: Borrador) =>
      actualizarMedicion(obtenerBase(), id, aCambios(borrador, new Date())),
    borrar: () => borrarMedicion(obtenerBase(), id, aIsoLocal(new Date())),
  };
}
