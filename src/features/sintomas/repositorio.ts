import { and, desc, isNull, like } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { sintomas, type Anotacion } from './esquema';

/** Crea la anotación o, si ya existe, la deja como viene. */
export async function guardarAnotacion(base: Base, anotacion: Anotacion) {
  await base
    .insert(sintomas)
    .values(anotacion)
    .onConflictDoUpdate({ target: sintomas.id, set: anotacion });
}

/** Anotaciones no borradas del día `AAAA-MM-DD`, la más reciente primero. */
export async function listarAnotacionesDelDia(base: Base, dia: string) {
  return base
    .select()
    .from(sintomas)
    .where(
      and(like(sintomas.ocurridoEn, `${dia}%`), isNull(sintomas.deletedAt)),
    )
    .orderBy(desc(sintomas.ocurridoEn));
}
