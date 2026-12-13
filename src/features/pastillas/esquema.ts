import { real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const UNIDADES = ['mg', 'comprimido', 'gotas', 'ml'] as const;
export type Unidad = (typeof UNIDADES)[number];

export const REPETICIONES = ['diaria', 'diaMedio', 'semanal'] as const;
export type Repeticion = (typeof REPETICIONES)[number];

// Horarios como lista JSON de textos "HH:MM" (ver logica.ts).
// Fechas como texto ISO en hora local; borrado suave con deletedAt.
// Repetición: null = diaria (las filas anteriores a P2.6 quedan así).
// diasSemana: lista JSON de 1 (lunes) a 7 (domingo), solo si es semanal.
// inicio: "AAAA-MM-DD" del primer día, solo si es día por medio.
// termino: "AAAA-MM-DD", opcional; después no se programan tomas.
// stock: unidades contadas en stockDesde; porToma: cuántas usa cada toma.
// Lo que queda se calcula (ver stock.ts); null = no lleva stock.
export const pastillas = sqliteTable('pastillas', {
  id: text('id').primaryKey(), // UUID
  nombre: text('nombre').notNull(),
  dosis: real('dosis').notNull(),
  unidad: text('unidad', { enum: UNIDADES }).notNull(),
  horarios: text('horarios').notNull(),
  notas: text('notas'),
  repeticion: text('repeticion', { enum: REPETICIONES }),
  diasSemana: text('diasSemana'),
  inicio: text('inicio'),
  termino: text('termino'),
  stock: real('stock'),
  porToma: real('porToma'),
  stockDesde: text('stockDesde'),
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

// Historial de horarios, para calcular la adherencia de días pasados. Solo se
// llena cuando un horario cambia: una pastilla sin filas usa el actual.
// Cada versión rige desde `desde` hasta la siguiente. id = "pastillaId|desde".
export const horariosPastilla = sqliteTable('horariosPastilla', {
  id: text('id').primaryKey(),
  pastillaId: text('pastillaId').notNull(),
  desde: text('desde').notNull(), // ISO local
  horarios: text('horarios').notNull(),
  repeticion: text('repeticion', { enum: REPETICIONES }),
  diasSemana: text('diasSemana'),
  inicio: text('inicio'),
  termino: text('termino'),
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
});

export type HorarioPastilla = typeof horariosPastilla.$inferSelect;
