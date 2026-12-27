import { aIsoLocal } from '@/utils/fechas';

import type { NuevaAgua } from './esquema';

export const ML_POR_VASO = 250;
/** Las otras cantidades a un toque. */
export const CANTIDADES = [100, 200, 330, 500];
/** Más que esto de una vez es casi seguro un cero de más. */
export const MAX_ML = 3000;

/** Los ml escritos a mano, o `null` si no son un número entero válido. */
export function leerMl(texto: string): number | null {
  if (!/^\d+$/.test(texto.trim())) return null;
  const ml = Number(texto);
  return ml >= 1 && ml <= MAX_ML ? ml : null;
}

/** Registro nuevo de agua tomada ahora. */
export function nuevaAgua(id: string, ahora: Date, ml: number): NuevaAgua {
  const iso = aIsoLocal(ahora);
  return {
    id,
    ml,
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
