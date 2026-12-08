import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import { openDatabaseSync } from 'expo-sqlite';

/** Lo que piden los repositorios: sirve para la base real y la de los tests. */
export type Base = BaseSQLiteDatabase<
  'sync' | 'async',
  unknown,
  Record<string, never>
>;

let base: ReturnType<typeof abrir> | undefined;

function abrir() {
  return drizzle(openDatabaseSync('disautonomia.db'));
}

/** Se abre al primer uso (no al importar) para que /dev siga andando en web. */
export function obtenerBase() {
  return (base ??= abrir());
}
