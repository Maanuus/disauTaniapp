import * as Crypto from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';
import { aIsoLocal, formatearHora } from '@/utils/fechas';

import type { Electrolito, TipoElectrolito } from './esquema';
import { nuevoElectrolito } from './logica';
import {
  insertarElectrolito,
  listarElectrolitosDelDia,
  quitarElectrolito,
} from './repositorio';

/** Electrolitos de hoy; se recargan al volver a la pantalla. Registrar avisa con "Deshacer". */
export function useElectrolitos() {
  const mostrar = useToast();
  const [delDia, setDelDia] = useState<Electrolito[] | null>(null);

  const recargar = useCallback(async () => {
    try {
      const dia = aIsoLocal(new Date()).slice(0, 10);
      setDelDia(await listarElectrolitosDelDia(obtenerBase(), dia));
    } catch {
      setDelDia(null);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  const deshacer = async (id: string) => {
    try {
      await quitarElectrolito(obtenerBase(), id);
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Anota un electrolito tomado ahora. */
  const registrar = async (tipo: TipoElectrolito, nombre: string) => {
    const ahora = new Date();
    const id = Crypto.randomUUID();
    try {
      await insertarElectrolito(
        obtenerBase(),
        nuevoElectrolito(tipo, nombre, id, ahora),
      );
    } catch {
      mostrar({ message: 'No se pudo guardar. Toca de nuevo.' });
      return;
    }
    await recargar();
    mostrar({
      message: `Anotado a las ${formatearHora(ahora)}`,
      actionLabel: 'Deshacer',
      onAction: () => deshacer(id),
    });
  };

  return { delDia, registrar };
}
