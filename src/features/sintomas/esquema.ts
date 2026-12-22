import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Una fila por anotación; puede haber varias al día.
// Cada síntoma va de 0 (no tuvo) a 3 (fuerte); null = no lo anotó.
// Fechas como texto ISO en hora local; borrado suave con deletedAt.
export const sintomas = sqliteTable('sintomas', {
  id: text('id').primaryKey(), // UUID
  ocurridoEn: text('ocurridoEn').notNull(),
  mareo: integer('mareo').$type<Nivel>(),
  palpitaciones: integer('palpitaciones').$type<Nivel>(),
  fatiga: integer('fatiga').$type<Nivel>(),
  nieblaMental: integer('nieblaMental').$type<Nivel>(),
  dolorCabeza: integer('dolorCabeza').$type<Nivel>(),
  nauseas: integer('nauseas').$type<Nivel>(),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
});

export type Nivel = 0 | 1 | 2 | 3;
export type Anotacion = typeof sintomas.$inferSelect;
