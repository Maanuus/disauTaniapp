import { desc, eq, isNull } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { episodios, type Episodio } from './esquema';

export async function insertarEpisodio(base: Base, episodio: Episodio) {
  await base.insert(episodios).values(episodio);
}

/** Borrado físico: solo para "Deshacer" de un toque por error (ver PRODUCTO.md). */
export async function quitarEpisodio(base: Base, id: string) {
  await base.delete(episodios).where(eq(episodios.id, id));
}

/** Episodios no borrados, los más recientes primero. */
export async function listarEpisodios(base: Base) {
  return base
    .select()
    .from(episodios)
    .where(isNull(episodios.deletedAt))
    .orderBy(desc(episodios.ocurridoEn));
}
