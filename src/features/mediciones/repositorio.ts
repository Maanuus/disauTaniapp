import { and, desc, eq, isNull } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { mediciones, type Medicion } from './esquema';

export async function insertarMedicion(base: Base, medicion: Medicion) {
  await base.insert(mediciones).values(medicion);
}

/** La medición, o `null` si no existe o está borrada. */
export async function obtenerMedicion(base: Base, id: string) {
  const [fila] = await base
    .select()
    .from(mediciones)
    .where(and(eq(mediciones.id, id), isNull(mediciones.deletedAt)));
  return fila ?? null;
}

export async function actualizarMedicion(
  base: Base,
  id: string,
  cambios: Partial<Omit<Medicion, 'id'>>,
) {
  await base.update(mediciones).set(cambios).where(eq(mediciones.id, id));
}

/** Borrado suave: sale de la lista pero el dato queda. */
export async function borrarMedicion(base: Base, id: string, ahora: string) {
  await actualizarMedicion(base, id, { updatedAt: ahora, deletedAt: ahora });
}

/** Mediciones no borradas, las más recientes primero. */
export async function listarMediciones(base: Base) {
  return base
    .select()
    .from(mediciones)
    .where(isNull(mediciones.deletedAt))
    .orderBy(desc(mediciones.ocurridoEn));
}
