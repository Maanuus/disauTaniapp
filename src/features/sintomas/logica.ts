import { aIsoLocal } from '@/utils/fechas';

import type { Anotacion, Nivel } from './esquema';

export const SINTOMAS = [
  'mareo',
  'palpitaciones',
  'fatiga',
  'nieblaMental',
  'dolorCabeza',
  'nauseas',
] as const;
export type Sintoma = (typeof SINTOMAS)[number];
export type Valores = Pick<Anotacion, Sintoma>;

export const NOMBRE_SINTOMA: Record<Sintoma, string> = {
  mareo: 'Mareo',
  palpitaciones: 'Palpitaciones',
  fatiga: 'Fatiga',
  nieblaMental: 'Niebla mental',
  dolorCabeza: 'Dolor de cabeza',
  nauseas: 'Náuseas',
};

export const NIVELES: readonly Nivel[] = [0, 1, 2, 3];
export const NOMBRE_NIVEL: Record<Nivel, string> = {
  0: 'No',
  1: 'Leve',
  2: 'Medio',
  3: 'Fuerte',
};

export const SIN_ANOTAR: Valores = {
  mareo: null,
  palpitaciones: null,
  fatiga: null,
  nieblaMental: null,
  dolorCabeza: null,
  nauseas: null,
};

/** Anotación en blanco con la hora de ahora. */
export function nuevaAnotacion(id: string, ahora: Date): Anotacion {
  const iso = aIsoLocal(ahora);
  return {
    id,
    ocurridoEn: iso,
    ...SIN_ANOTAR,
    createdAt: iso,
    updatedAt: iso,
    deletedAt: null,
  };
}

/**
 * Marca un nivel; tocar el que ya estaba lo desmarca. Si no queda nada
 * marcado, la anotación se da por borrada (y revive al marcar de nuevo).
 */
export function conNivel(
  anotacion: Anotacion,
  sintoma: Sintoma,
  nivel: Nivel,
  ahora: Date,
): Anotacion {
  const iso = aIsoLocal(ahora);
  const nueva = {
    ...anotacion,
    [sintoma]: anotacion[sintoma] === nivel ? null : nivel,
    updatedAt: iso,
  };
  const vacia = SINTOMAS.every((s) => nueva[s] === null);
  return { ...nueva, deletedAt: vacia ? iso : null };
}

/** Lo más fuerte primero: "Fuerte: mareo, náuseas. Leve: fatiga". */
export function resumen(valores: Valores): string {
  const con = (nivel: Nivel) =>
    SINTOMAS.filter((s) => valores[s] === nivel).map((s) =>
      NOMBRE_SINTOMA[s].toLowerCase(),
    );
  const partes = ([3, 2, 1] as const)
    .filter((nivel) => con(nivel).length > 0)
    .map((nivel) => `${NOMBRE_NIVEL[nivel]}: ${con(nivel).join(', ')}`);
  if (partes.length > 0) return partes.join('. ');
  // "Sin síntomas" solo si respondió los seis: lo no anotado no es un "no".
  const negados = con(0);
  return negados.length === SINTOMAS.length
    ? 'Sin síntomas'
    : `Sin ${negados.join(', ')}`;
}
