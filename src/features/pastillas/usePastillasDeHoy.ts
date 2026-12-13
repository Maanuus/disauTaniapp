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
  actualizarEstadoToma,
  insertarToma,
  listarPastillas,
  listarTomasDelDia,
  listarTomasRegistradasDesde,
  quitarToma,
} from './repositorio';
import { alertasStock, inicioConteo, type AlertaStock } from './stock';

/** Tomas de hoy; se recargan al volver a la pantalla. Marcar avisa con "Deshacer". */
export function usePastillasDeHoy() {
  const mostrar = useToast();
  const [filas, setFilas] = useState<FilaToma[] | null>(null);

  const [alertas, setAlertas] = useState<AlertaStock[]>([]);

  const recargar = useCallback(async () => {
    const ahora = new Date();
    try {
      const base = obtenerBase();
      const [pastillas, registros] = await Promise.all([
        listarPastillas(base),
        listarTomasDelDia(base, aIsoLocal(ahora).slice(0, 10)),
      ]);
      setFilas(tomasDelDia(pastillas, registros, ahora));
      const desde = inicioConteo(pastillas);
      const contadas = desde
        ? await listarTomasRegistradasDesde(base, desde)
        : [];
      // Las de hoy van aparte: una respondida antes del conteo también cuenta.
      const porId = new Map([...contadas, ...registros].map((t) => [t.id, t]));
      setAlertas(alertasStock(pastillas, [...porId.values()], ahora));
    } catch {
      // shortcut: sin base (web) la tarjeta se oculta en vez de tumbar Hoy; en el teléfono no debería pasar.
      setFilas(null);
      setAlertas([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  /** Vuelve la toma a como estaba antes de marcarla (o la quita si no había nada). */
  const deshacer = async (anterior: FilaToma, id: string) => {
    try {
      const base = obtenerBase();
      if (anterior.tomaId === null) {
        await quitarToma(base, id);
      } else {
        // Con tomaId solo puede estar tomada u omitida.
        const ahoraIso = aIsoLocal(new Date());
        await actualizarEstadoToma(
          base,
          id,
          anterior.estado as EstadoRegistro,
          anterior.registradaEn ?? ahoraIso,
          ahoraIso,
        );
      }
      await reconstruirRecordatorios();
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Marca una toma como tomada u omitida, con la hora real. Si ya estaba respondida, la cambia. */
  const marcar = async (fila: FilaToma, estado: EstadoRegistro) => {
    const ahora = new Date();
    const ahoraIso = aIsoLocal(ahora);
    const id = fila.tomaId ?? Crypto.randomUUID();
    try {
      const base = obtenerBase();
      if (fila.tomaId === null) {
        await insertarToma(
          base,
          nuevaToma(fila.pastillaId, fila.programadaPara, estado, id, ahora),
        );
      } else {
        await actualizarEstadoToma(base, id, estado, ahoraIso, ahoraIso);
      }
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
      onAction: () => deshacer(fila, id),
    });
  };

  return { filas, alertas, marcar };
}
