import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Una fila por cada toque; el total del día se suma de aquí.
// Fechas como texto ISO en hora local (ver utils/fechas.ts).
export const agua = sqliteTable('agua', {
  id: text('id').primaryKey(), // UUID
  ml: integer('ml').notNull(),
  ocurridoEn: text('ocurridoEn').notNull(),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
});

export type NuevaAgua = typeof agua.$inferInsert;
