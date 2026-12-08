import { useEffect, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import { aCambios, type Detalle } from './detalle';
import type { Episodio } from './esquema';
import {
  actualizarEpisodio,
  borrarEpisodio,
  obtenerEpisodio,
} from './repositorio';
import { aIsoLocal } from '@/utils/fechas';

/** Un episodio para editar: `undefined` mientras carga, `null` si no existe. */
export function useDetalleEpisodio(id: string) {
  const [episodio, setEpisodio] = useState<Episodio | null | undefined>();

  useEffect(() => {
    obtenerEpisodio(obtenerBase(), id).then(setEpisodio);
  }, [id]);

  return {
    episodio,
    guardar: (detalle: Detalle) =>
      actualizarEpisodio(obtenerBase(), id, aCambios(detalle, new Date())),
    borrar: () => borrarEpisodio(obtenerBase(), id, aIsoLocal(new Date())),
  };
}
