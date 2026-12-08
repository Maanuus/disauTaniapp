import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Fechas como texto ISO en hora local (ver MEMORY.md); borrado suave con deleted_at.
export const episodes = sqliteTable('episodes', {
  id: text('id').primaryKey(), // UUID
  occurredAt: text('occurred_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
