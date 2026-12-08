import { real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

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

export const ESTADOS_REGISTRO = ['tomada', 'omitida'] as const;
export type EstadoRegistro = (typeof ESTADOS_REGISTRO)[number];

// Solo se guardan las tomas respondidas. "Pendiente" y "perdida" se calculan
// según la hora (ver logica.ts). Una toma por pastilla y horario.
export const tomas = sqliteTable(
  'tomas',
  {
    id: text('id').primaryKey(), // UUID
    pastillaId: text('pastillaId').notNull(),
    programadaPara: text('programadaPara').notNull(), // ISO local del horario
    estado: text('estado', { enum: ESTADOS_REGISTRO }).notNull(),
    registradaEn: text('registradaEn').notNull(),
    createdAt: text('createdAt').notNull(),
    updatedAt: text('updatedAt').notNull(),
  },
  (tabla) => [
    uniqueIndex('tomas_pastilla_programada').on(
      tabla.pastillaId,
      tabla.programadaPara,
    ),
  ],
);

export type Toma = typeof tomas.$inferSelect;
export type NuevaToma = typeof tomas.$inferInsert;
