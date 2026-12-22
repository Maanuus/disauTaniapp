import { aIsoLocal } from '@/utils/fechas';

import type { NuevaAgua } from './esquema';

export const ML_POR_VASO = 250;

/** Registro nuevo de un vaso de agua tomado ahora. */
export function nuevaAgua(id: string, ahora: Date): NuevaAgua {
  const iso = aIsoLocal(ahora);
  return {
    id,
    ml: ML_POR_VASO,
    ocurridoEn: iso,
    createdAt: iso,
    updatedAt: iso,
  };
}

/** Total del día en litros, con coma decimal: "1,25 L hoy". */
export function textoAgua(totalMl: number): string {
  if (totalMl === 0) return 'Nada anotado aún';
  return `${String(totalMl / 1000).replace('.', ',')} L hoy`;
}
