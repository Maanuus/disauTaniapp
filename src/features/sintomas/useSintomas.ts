import * as Crypto from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';
import { aIsoLocal } from '@/utils/fechas';

import type { Anotacion, Nivel } from './esquema';
import { conNivel, nuevaAnotacion, type Sintoma } from './logica';
import { guardarAnotacion, listarAnotacionesDelDia } from './repositorio';

/**
 * Anotación abierta (`null` = en blanco) y las de hoy. Cada toque se guarda
 * solo; el primero crea la anotación con la hora de ese momento.
 */
export function useSintomas() {
  const mostrar = useToast();
  const [abierta, setAbierta] = useState<Anotacion | null>(null);
  const [delDia, setDelDia] = useState<Anotacion[]>([]);
  // Dos toques seguidos pueden llegar antes del nuevo render: el segundo
  // parte de aquí para no perder el primero ni crear otra fila.
  const actual = useRef<Anotacion | null>(null);

  const abrir = (anotacion: Anotacion | null) => {
    actual.current = anotacion;
    setAbierta(anotacion);
  };

  const recargar = useCallback(async () => {
    const dia = aIsoLocal(new Date()).slice(0, 10);
    setDelDia(await listarAnotacionesDelDia(obtenerBase(), dia));
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar().catch(() => undefined);
    }, [recargar]),
  );

  const tocar = async (sintoma: Sintoma, nivel: Nivel) => {
    const ahora = new Date();
    const previa = actual.current;
    const nueva = conNivel(
      previa ?? nuevaAnotacion(Crypto.randomUUID(), ahora),
      sintoma,
      nivel,
      ahora,
    );
    abrir(nueva);
    try {
      await guardarAnotacion(obtenerBase(), nueva);
      await recargar();
    } catch {
      abrir(previa);
      mostrar({ message: 'No se pudo guardar. Toca de nuevo.' });
    }
  };

  const recuperar = async (anotacion: Anotacion) => {
    try {
      await guardarAnotacion(obtenerBase(), {
        ...anotacion,
        updatedAt: aIsoLocal(new Date()),
      });
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo deshacer. Intenta de nuevo.' });
    }
  };

  /** Borrado suave de la abierta, con "Deshacer"; queda una en blanco. */
  const borrar = async () => {
    const anotacion = actual.current;
    if (!anotacion) return;
    const iso = aIsoLocal(new Date());
    try {
      await guardarAnotacion(obtenerBase(), {
        ...anotacion,
        updatedAt: iso,
        deletedAt: iso,
      });
      abrir(null);
      await recargar();
    } catch {
      mostrar({ message: 'No se pudo borrar. Intenta de nuevo.' });
      return;
    }
    mostrar({
      message: 'Anotación borrada',
      actionLabel: 'Deshacer',
      onAction: () => recuperar(anotacion),
    });
  };

  return { abierta, delDia, abrir, tocar, borrar };
}
