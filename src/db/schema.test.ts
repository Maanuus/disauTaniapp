import { DatabaseSync } from 'node:sqlite';

import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/sqlite-proxy';
import { migrate } from 'drizzle-orm/sqlite-proxy/migrator';

import { episodes } from './schema';

// expo-sqlite no corre en Jest: se usa node:sqlite con las mismas migraciones.
function openTestDb() {
  const sqlite = new DatabaseSync(':memory:');
  const db = drizzle(async (sql, params, method) => {
    const stmt = sqlite.prepare(sql);
    if (method === 'run') {
      stmt.run(...params);
      return { rows: [] };
    }
    stmt.setReturnArrays(true);
    const rows = stmt.all(...params) as unknown as unknown[][];
    return { rows: method === 'get' ? (rows[0] ?? []) : rows };
  });
  return { db, sqlite };
}

test('migra, guarda y lee un episodio', async () => {
  const { db, sqlite } = openTestDb();
  await migrate(
    db,
    async (queries) => {
      for (const q of queries) sqlite.exec(q);
    },
    { migrationsFolder: 'src/db/migrations' },
  );

  const row = {
    id: '0b0f6a52-6f0e-4c1a-9d0b-3a8f4f1c2e11',
    occurredAt: '2026-12-08T14:32:00',
    createdAt: '2026-12-08T14:32:01',
    updatedAt: '2026-12-08T14:32:01',
    deletedAt: null,
  };
  await db.insert(episodes).values(row);

  const [found] = await db
    .select()
    .from(episodes)
    .where(eq(episodes.id, row.id));
  expect(found).toEqual(row);
});
