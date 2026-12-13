import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TIPOS_ELECTROLITO = ['capsula', 'bebida'] as const;
export type TipoElectrolito = (typeof TIPOS_ELECTROLITO)[number];

// Solo se guarda cuándo se tomó: no tiene horario ni recordatorios.
// Fechas como texto ISO en hora local (ver utils/fechas.ts).
export const electrolitos = sqliteTable('electrolitos', {
  id: text('id').primaryKey(), // UUID
  tipo: text('tipo', { enum: TIPOS_ELECTROLITO }).notNull(),
  nombre: text('nombre'), // marca o nombre libre, opcional
  ocurridoEn: text('ocurridoEn').notNull(),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
});

export type Electrolito = typeof electrolitos.$inferSelect;
export type NuevoElectrolito = typeof electrolitos.$inferInsert;
