import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TIPOS_EPISODIO = ['desmayo', 'casiDesmayo'] as const;
export type TipoEpisodio = (typeof TIPOS_EPISODIO)[number];

// Fechas como texto ISO en hora local (ver MEMORY.md); borrado suave con deletedAt.
export const episodios = sqliteTable('episodios', {
  id: text('id').primaryKey(), // UUID
  tipo: text('tipo', { enum: TIPOS_EPISODIO }).notNull(),
  ocurridoEn: text('ocurridoEn').notNull(),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
});

export type Episodio = typeof episodios.$inferSelect;
