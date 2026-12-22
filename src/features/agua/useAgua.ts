import * as Crypto from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';
import { aIsoLocal, formatearHora } from '@/utils/fechas';

import { ML_POR_VASO, nuevaAgua } from './logica';
import { insertarAgua, quitarAgua, totalAguaDelDia } from './repositorio';

/** Agua de hoy; se recarga al volver a la pantalla. Sumar avisa con "Deshacer". */
export function useAgua() {
  const mostrar = useToast();
  const [totalMl, setTotalMl] = useState<number | null>(null);

  const recargar = useCallback(async () => {
    try {
      const dia = aIsoLocal(new Date()).slice(0, 10);
      setTotalMl(await totalAguaDelDia(obtenerBase(), dia));
    } catch {
      setTotalMl(null);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  const deshacer = async (id: string) => {
    try {
      await quitarAgua(obtenerBase(), id);
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Anota un vaso tomado ahora. */
  const sumar = async () => {
    const ahora = new Date();
    const id = Crypto.randomUUID();
    try {
      await insertarAgua(obtenerBase(), nuevaAgua(id, ahora));
    } catch {
      mostrar({ message: 'No se pudo guardar. Toca de nuevo.' });
      return;
    }
    await recargar();
    mostrar({
      message: `${ML_POR_VASO} ml anotados a las ${formatearHora(ahora)}`,
      actionLabel: 'Deshacer',
      onAction: () => deshacer(id),
    });
  };

  return { totalMl, sumar };
}
