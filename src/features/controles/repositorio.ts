import { and, eq, isNull } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { controles, type Control } from './esquema';

export async function insertarControl(base: Base, control: Control) {
  await base.insert(controles).values(control);
}

/** El control, o `null` si no existe o está borrado. */
export async function obtenerControl(base: Base, id: string) {
  const [fila] = await base
    .select()
    .from(controles)
    .where(and(eq(controles.id, id), isNull(controles.deletedAt)));
  return fila ?? null;
}

export async function actualizarControl(
  base: Base,
  id: string,
  cambios: Partial<Omit<Control, 'id'>>,
) {
  await base.update(controles).set(cambios).where(eq(controles.id, id));
}

/** Borrado suave: sale de la lista pero el dato queda. */
export async function borrarControl(base: Base, id: string, ahora: string) {
  await actualizarControl(base, id, { updatedAt: ahora, deletedAt: ahora });
}

/** Controles no borrados; el orden lo pone `separar` (logica.ts). */
export async function listarControles(base: Base) {
  return base.select().from(controles).where(isNull(controles.deletedAt));
}
