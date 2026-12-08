import { real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const UNIDADES = ['mg', 'comprimido', 'gotas', 'ml'] as const;
export type Unidad = (typeof UNIDADES)[number];

// Horarios como lista JSON de textos "HH:MM" (ver logica.ts).
// Fechas como texto ISO en hora local; borrado suave con deletedAt.
export const pastillas = sqliteTable('pastillas', {
  id: text('id').primaryKey(), // UUID
  nombre: text('nombre').notNull(),
  dosis: real('dosis').notNull(),
  unidad: text('unidad', { enum: UNIDADES }).notNull(),
  horarios: text('horarios').notNull(),
  notas: text('notas'),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
});

export type Pastilla = typeof pastillas.$inferSelect;
export type NuevaPastilla = typeof pastillas.$inferInsert;
