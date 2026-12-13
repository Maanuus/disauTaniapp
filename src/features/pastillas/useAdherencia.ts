import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { obtenerBase } from '@/db/cliente';

import {
  adherencia,
  diasDelPeriodo,
  primerDia,
  type Adherencia,
  type Periodo,
} from './adherencia';
import {
  listarHorarios,
  listarPastillasConBorradas,
  listarTomasDesde,
} from './repositorio';

type Datos = {
  periodo: Periodo;
  resumen: Adherencia;
  primero: string | null;
};

/** Adherencia del período elegido: `undefined` cargando, `null` si no se pudo leer. */
export function useAdherencia() {
  const [{ periodo, atras }, setVista] = useState<{
    periodo: Periodo;
    atras: number;
  }>({ periodo: 'semana', atras: 0 });
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      // Si se cambia de período antes de terminar, la respuesta vieja se descarta.
      let vigente = true;
      const cargar = async () => {
        const ahora = new Date();
        const dias = diasDelPeriodo(periodo, atras, ahora);
        const base = obtenerBase();
        const [pastillas, historial, tomas] = await Promise.all([
          listarPastillasConBorradas(base),
          listarHorarios(base),
          listarTomasDesde(base, dias[0]),
        ]);
        if (!vigente) return;
        setDatos({
          periodo,
          resumen: adherencia(pastillas, historial, tomas, dias, ahora),
          primero: primerDia(pastillas),
        });
      };
      cargar().catch(() => {
        if (vigente) setDatos(null);
      });
      return () => {
        vigente = false;
      };
    }, [periodo, atras]),
  );

  const hayAntes =
    !!datos?.primero && datos.resumen.dias[0].dia > datos.primero;

  return {
    datos,
    cambiarPeriodo: (nuevo: Periodo) => setVista({ periodo: nuevo, atras: 0 }),
    anterior: hayAntes
      ? () => setVista({ periodo, atras: atras + 1 })
      : undefined,
    siguiente:
      atras > 0 ? () => setVista({ periodo, atras: atras - 1 }) : undefined,
  };
}
