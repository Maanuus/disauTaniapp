import { eq, gte, isNull, like } from 'drizzle-orm';

import type { Base } from '@/db/cliente';

import {
  horariosPastilla,
  pastillas,
  tomas,
  type EstadoRegistro,
  type NuevaPastilla,
  type NuevaToma,
  type Pastilla,
} from './esquema';
import { cambiaElHorario, type CambiosPastilla, type Horario } from './logica';

export async function insertarPastilla(base: Base, pastilla: NuevaPastilla) {
  await base.insert(pastillas).values(pastilla);
}

export async function obtenerPastilla(base: Base, id: string) {
  const [fila] = await base
    .select()
    .from(pastillas)
    .where(eq(pastillas.id, id));
  return fila ?? null;
}

export async function actualizarPastilla(
  base: Base,
  id: string,
  cambios: CambiosPastilla,
) {
  const antes = await obtenerPastilla(base, id);
  const cambia = antes !== null && cambiaElHorario(antes, cambios);
  // El horario anterior, si todavía no estaba en el historial.
  if (cambia) await guardarHorario(base, id, antes, antes.createdAt);
  await base.update(pastillas).set(cambios).where(eq(pastillas.id, id));
  if (cambia) await guardarHorario(base, id, cambios, cambios.updatedAt, true);
}

async function guardarHorario(
  base: Base,
  pastillaId: string,
  { horarios, repeticion, diasSemana, inicio, termino }: Horario,
  desde: string,
  reemplazar = false,
) {
  const horario = { horarios, repeticion, diasSemana, inicio, termino };
  const insercion = base.insert(horariosPastilla).values({
    ...horario,
    id: `${pastillaId}|${desde}`,
    pastillaId,
    desde,
    createdAt: desde,
    updatedAt: desde,
  });
  await (reemplazar
    ? insercion.onConflictDoUpdate({
        target: horariosPastilla.id,
        set: horario,
      })
    : insercion.onConflictDoNothing());
}

export function listarHorarios(base: Base) {
  return base.select().from(horariosPastilla);
}

/** También las borradas: su historial cuenta para la adherencia. */
export function listarPastillasConBorradas(base: Base) {
  return base.select().from(pastillas);
}

/** Borrado suave: la pastilla sale de la lista pero el historial de tomas queda. */
export async function borrarPastilla(base: Base, id: string, ahora: string) {
  await base
    .update(pastillas)
    .set({ deletedAt: ahora })
    .where(eq(pastillas.id, id));
}

/** Pastillas no borradas, por nombre. Se ordena en JS: SQLite no ordena tildes bien. */
export async function listarPastillas(base: Base): Promise<Pastilla[]> {
  const filas = await base
    .select()
    .from(pastillas)
    .where(isNull(pastillas.deletedAt));
  return filas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export async function insertarToma(base: Base, toma: NuevaToma) {
  await base.insert(tomas).values(toma);
}

/** Cambia una toma ya respondida (Tomada ↔ Omitida) y su hora de registro. */
export async function actualizarEstadoToma(
  base: Base,
  id: string,
  estado: EstadoRegistro,
  registradaEn: string,
  updatedAt: string,
) {
  await base
    .update(tomas)
    .set({ estado, registradaEn, updatedAt })
    .where(eq(tomas.id, id));
}

/** Quita un registro de toma: sirve para "Deshacer". */
export async function quitarToma(base: Base, id: string) {
  await base.delete(tomas).where(eq(tomas.id, id));
}

/** Tomas respondidas del día `AAAA-MM-DD`. */
export function listarTomasDelDia(base: Base, dia: string) {
  return base
    .select()
    .from(tomas)
    .where(like(tomas.programadaPara, `${dia}%`));
}

/** Tomas respondidas desde el día `AAAA-MM-DD` en adelante. */
export function listarTomasDesde(base: Base, dia: string) {
  return base
    .select()
    .from(tomas)
    .where(gte(tomas.programadaPara, `${dia}T00:00:00`));
}

/** Tomas marcadas desde ese instante, para calcular el stock. */
export function listarTomasRegistradasDesde(base: Base, iso: string) {
  return base.select().from(tomas).where(gte(tomas.registradaEn, iso));
}

/** Respuesta desde un aviso: si ya había una toma, la reemplaza (gana la última respuesta). */
export async function registrarToma(base: Base, toma: NuevaToma) {
  await base
    .insert(tomas)
    .values(toma)
    .onConflictDoUpdate({
      target: [tomas.pastillaId, tomas.programadaPara],
      set: {
        estado: toma.estado,
        registradaEn: toma.registradaEn,
        updatedAt: toma.updatedAt,
      },
    });
}
