import { router } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useCallback, useRef } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';

import {
  esToqueRepetido,
  mensajeGuardado,
  nuevoEpisodio,
  type UltimoEpisodio,
} from './logica';
import { insertarEpisodio, quitarEpisodio } from './repositorio';
import type { TipoEpisodio } from './esquema';

/** Devuelve `registrar(tipo)`: guarda el episodio y avisa con "Deshacer". */
export function useRegistrarEpisodio() {
  const mostrar = useToast();
  const ultimo = useRef<UltimoEpisodio | null>(null);

  return useCallback(
    async (tipo: TipoEpisodio) => {
      const deshacer = async (id: string) => {
        try {
          await quitarEpisodio(obtenerBase(), id);
          ultimo.current = null;
          mostrar({ message: 'Episodio deshecho' });
        } catch {
          mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
        }
      };
      const mostrarGuardado = ({ id, tipo, hora }: UltimoEpisodio) =>
        mostrar({
          message: mensajeGuardado(hora),
          actionLabel: 'Deshacer',
          onAction: () => deshacer(id),
          secondaryLabel: 'Detalles',
          onSecondary: () =>
            router.push({ pathname: '/episodios/[id]', params: { id } }),
        });

      const ahora = new Date();
      if (ultimo.current && esToqueRepetido(ultimo.current, tipo, ahora)) {
        mostrarGuardado(ultimo.current);
        return;
      }
      const episodio = nuevoEpisodio(tipo, Crypto.randomUUID(), ahora);
      try {
        await insertarEpisodio(obtenerBase(), episodio);
      } catch {
        mostrar({ message: 'No se pudo guardar. Toca de nuevo.' });
        return;
      }
      ultimo.current = { id: episodio.id, tipo, hora: ahora };
      mostrarGuardado(ultimo.current);
    },
    [mostrar],
  );
}
