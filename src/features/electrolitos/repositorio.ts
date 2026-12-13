import { eq, like } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { electrolitos, type NuevoElectrolito } from './esquema';

export async function insertarElectrolito(
  base: Base,
  electrolito: NuevoElectrolito,
) {
  await base.insert(electrolitos).values(electrolito);
}

/** Quita un registro: sirve para "Deshacer". */
export async function quitarElectrolito(base: Base, id: string) {
  await base.delete(electrolitos).where(eq(electrolitos.id, id));
}

/** Electrolitos tomados el día `AAAA-MM-DD`, en orden de hora. */
export async function listarElectrolitosDelDia(base: Base, dia: string) {
  const filas = await base
    .select()
    .from(electrolitos)
    .where(like(electrolitos.ocurridoEn, `${dia}%`));
  return filas.sort((a, b) => a.ocurridoEn.localeCompare(b.ocurridoEn));
}
