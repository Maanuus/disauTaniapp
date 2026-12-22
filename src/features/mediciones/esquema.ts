import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const POSICIONES = ['acostada', 'sentada', 'dePie'] as const;
export type Posicion = (typeof POSICIONES)[number];

// Una fila por toma: lo medido en el mismo momento va junto. Todo opcional
// (null = no se midió). Fechas ISO en hora local; borrado suave con deletedAt.
export const mediciones = sqliteTable('mediciones', {
  id: text('id').primaryKey(), // UUID
  ocurridoEn: text('ocurridoEn').notNull(),
  presionAlta: integer('presionAlta'), // mmHg
  presionBaja: integer('presionBaja'), // mmHg
  pulso: integer('pulso'), // lpm
  saturacion: integer('saturacion'), // %
  temperatura: real('temperatura'), // °C
  peso: real('peso'), // kg
  posicion: text('posicion', { enum: POSICIONES }),
  // Solo en el test de pie guiado: minuto de pie y a qué test pertenece.
  minutoDePie: integer('minutoDePie'),
  testId: text('testId'),
  notas: text('notas'),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
});

export type Medicion = typeof mediciones.$inferSelect;
