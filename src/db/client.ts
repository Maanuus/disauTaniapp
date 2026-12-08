import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

// Se abre al llamarla (no al importar) para que /dev siga andando en web.
export function openDb() {
  return drizzle(openDatabaseSync('disautonomia.db'), { schema });
}
