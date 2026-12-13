import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TIPOS_EPISODIO = ['desmayo', 'casiDesmayo'] as const;
export type TipoEpisodio = (typeof TIPOS_EPISODIO)[number];

export const DURACIONES = [
  'segundos',
  'menosDeUnMinuto',
  'unoACincoMinutos',
  'masDeCincoMinutos',
] as const;
export type Duracion = (typeof DURACIONES)[number];

export const ACTIVIDADES = [
  'dePie',
  'caminando',
  'sentada',
  'enLaMicro',
  'ducha',
  'ejercicio',
  'despuesDeComer',
  'acostada',
] as const;
export type Actividad = (typeof ACTIVIDADES)[number];

export const SINTOMAS = [
  'mareo',
  'visionBorrosa',
  'sudor',
  'nauseas',
  'palpitaciones',
  'zumbido',
  'debilidad',
] as const;
export type Sintoma = (typeof SINTOMAS)[number];

export const RECUPERACIONES = ['rapida', 'enMinutos', 'lenta'] as const;
export type Recuperacion = (typeof RECUPERACIONES)[number];

// Fechas como texto ISO en hora local (ver MEMORY.md); borrado suave con deletedAt.
// Los detalles son todos opcionales: null = no se respondió.
export const episodios = sqliteTable('episodios', {
  id: text('id').primaryKey(), // UUID
  tipo: text('tipo', { enum: TIPOS_EPISODIO }).notNull(),
  ocurridoEn: text('ocurridoEn').notNull(),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
  deletedAt: text('deletedAt'),
  duracion: text('duracion', { enum: DURACIONES }),
  actividad: text('actividad', { enum: ACTIVIDADES }),
  sintomas: text('sintomas'), // lista en JSON, ver detalle.ts
  calor: integer('calor', { mode: 'boolean' }),
  golpe: integer('golpe', { mode: 'boolean' }),
  regla: integer('regla', { mode: 'boolean' }),
  recuperacion: text('recuperacion', { enum: RECUPERACIONES }),
  notas: text('notas'),
});

export type Episodio = typeof episodios.$inferSelect;
export type NuevoEpisodio = typeof episodios.$inferInsert;
