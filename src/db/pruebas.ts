import { DatabaseSync } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/sqlite-proxy';
import { migrate } from 'drizzle-orm/sqlite-proxy/migrator';

/** Base en memoria con las migraciones reales. expo-sqlite no corre en Jest. */
export async function abrirBaseDePrueba() {
  const sqlite = new DatabaseSync(':memory:');
  const base = drizzle(async (sql, params, metodo) => {
    const consulta = sqlite.prepare(sql);
    if (metodo === 'run') {
      consulta.run(...params);
      return { rows: [] };
    }
    consulta.setReturnArrays(true);
    const filas = consulta.all(...params) as unknown as unknown[][];
    return { rows: metodo === 'get' ? (filas[0] ?? []) : filas };
  });
  await migrate(
    base,
    async (consultas) => {
      for (const consulta of consultas) sqlite.exec(consulta);
    },
    { migrationsFolder: 'src/db/migrations' },
  );
  return base;
}
