import { desc, eq, isNull } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import { episodios, type Episodio, type NuevoEpisodio } from './esquema';

export async function insertarEpisodio(base: Base, episodio: NuevoEpisodio) {
  await base.insert(episodios).values(episodio);
}

export async function obtenerEpisodio(base: Base, id: string) {
  const [fila] = await base
    .select()
    .from(episodios)
    .where(eq(episodios.id, id));
  return fila ?? null;
}

/** Guarda los detalles de un episodio (ver aCambios en detalle.ts). */
export async function actualizarEpisodio(
  base: Base,
  id: string,
  cambios: Partial<Omit<Episodio, 'id'>>,
) {
  await base.update(episodios).set(cambios).where(eq(episodios.id, id));
}

/** Borrado suave: el episodio sale de la lista pero el dato queda. */
export async function borrarEpisodio(base: Base, id: string, ahora: string) {
  await base
    .update(episodios)
    .set({ deletedAt: ahora })
    .where(eq(episodios.id, id));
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
