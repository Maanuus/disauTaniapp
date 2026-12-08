import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import { deleteDatabaseAsync, openDatabaseSync } from 'expo-sqlite';

import { obtenerClave } from './almacenClave';
import { pragmaClave } from './claveBase';

/** Lo que piden los repositorios: sirve para la base real y la de los tests. */
export type Base = BaseSQLiteDatabase<
  'sync' | 'async',
  unknown,
  Record<string, never>
>;

const NOMBRE = 'disautonomia.db';

function abrir(sqlite: ReturnType<typeof openDatabaseSync>) {
  return drizzle(sqlite);
}

let base: ReturnType<typeof abrir> | undefined;
let preparacion: Promise<void> | undefined;

async function abrirCifrada() {
  const { clave, nueva } = await obtenerClave();
  // Sin clave guardada no hay forma de leer una base previa: se descarta (aún sin datos reales).
  if (nueva) await deleteDatabaseAsync(NOMBRE).catch(() => undefined);
  const sqlite = openDatabaseSync(NOMBRE);
  sqlite.execSync(pragmaClave(clave));
  base = abrir(sqlite);
}

/**
 * Abre la base cifrada. Va antes de cualquier lectura: la puerta de arranque
 * y las respuestas a notificaciones (con la app cerrada) lo llaman.
 */
export function prepararBase(): Promise<void> {
  preparacion ??= abrirCifrada().catch((error: unknown) => {
    preparacion = undefined;
    throw error;
  });
  return preparacion;
}

export function obtenerBase() {
  if (!base)
    throw new Error('La base aún no está abierta: falta prepararBase().');
  return base;
}
