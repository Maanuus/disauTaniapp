import { eq, like } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { agua, type NuevaAgua } from './esquema';

export async function insertarAgua(base: Base, vaso: NuevaAgua) {
  await base.insert(agua).values(vaso);
}

/** Quita un registro: sirve para "Deshacer". */
export async function quitarAgua(base: Base, id: string) {
  await base.delete(agua).where(eq(agua.id, id));
}

/** Mililitros tomados el día `AAAA-MM-DD`. */
export async function totalAguaDelDia(base: Base, dia: string) {
  const filas = await base
    .select()
    .from(agua)
    .where(like(agua.ocurridoEn, `${dia}%`));
  return filas.reduce((total, fila) => total + fila.ml, 0);
}
