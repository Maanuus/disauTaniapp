import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TIPOS_CONTROL = [
  'control',
  'examen',
  'muestra',
  'receta',
] as const;
export type TipoControl = (typeof TIPOS_CONTROL)[number];

// Día y hora van aparte porque la hora es opcional (null = sin hora fija).
// Borrado suave con deletedAt.
export const controles = sqliteTable('controles', {
  id: text('id').primaryKey(), // UUID
  tipo: text('tipo', { enum: TIPOS_CONTROL }).notNull(),
  dia: text('dia').notNull(), // AAAA-MM-DD
  hora: text('hora'), // HH:MM
  especialista: text('especialista'),
  lugar: text('lugar'),
  preguntas: text('preguntas'), // una por línea
  notas: text('notas'),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
});

export type Control = typeof controles.$inferSelect;
