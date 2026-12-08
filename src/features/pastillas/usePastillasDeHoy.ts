import { useFocusEffect } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useCallback, useState } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';
import { reconstruirRecordatorios } from '@/features/recordatorios/notificaciones';
import { aIsoLocal, formatearHora } from '@/utils/fechas';

import type { EstadoRegistro } from './esquema';
import { nuevaToma, tomasDelDia, type FilaToma } from './logica';
import {
  insertarToma,
  listarPastillas,
  listarTomasDelDia,
  quitarToma,
} from './repositorio';

/** Tomas de hoy; se recargan al volver a la pantalla. Marcar avisa con "Deshacer". */
export function usePastillasDeHoy() {
  const mostrar = useToast();
  const [filas, setFilas] = useState<FilaToma[] | null>(null);

  const recargar = useCallback(async () => {
    const ahora = new Date();
    try {
      const base = obtenerBase();
      const [pastillas, registros] = await Promise.all([
        listarPastillas(base),
        listarTomasDelDia(base, aIsoLocal(ahora).slice(0, 10)),
      ]);
      setFilas(tomasDelDia(pastillas, registros, ahora));
    } catch {
      // shortcut: sin base (web) la tarjeta se oculta en vez de tumbar Hoy; en el teléfono no debería pasar.
      setFilas(null);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  const deshacer = async (id: string) => {
    try {
      await quitarToma(obtenerBase(), id);
      await reconstruirRecordatorios();
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Marca una toma como tomada u omitida, con la hora real. */
  const marcar = async (fila: FilaToma, estado: EstadoRegistro) => {
    const ahora = new Date();
    const id = Crypto.randomUUID();
    try {
      await insertarToma(
        obtenerBase(),
        nuevaToma(fila.pastillaId, fila.programadaPara, estado, id, ahora),
      );
    } catch {
      mostrar({ message: 'No se pudo guardar. Toca de nuevo.' });
      return;
    }
    await reconstruirRecordatorios();
    await recargar();
    mostrar({
      message:
        estado === 'tomada'
          ? `Tomada a las ${formatearHora(ahora)}`
          : `Omitida a las ${formatearHora(ahora)}`,
      actionLabel: 'Deshacer',
      onAction: () => deshacer(id),
    });
  };

  return { filas, marcar };
}
