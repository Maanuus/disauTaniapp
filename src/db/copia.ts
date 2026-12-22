import { eq } from 'drizzle-orm';

import { agua } from '@/features/agua/esquema';
import { controles } from '@/features/controles/esquema';
import { electrolitos } from '@/features/electrolitos/esquema';
import { episodios } from '@/features/episodios/esquema';
import { mediciones } from '@/features/mediciones/esquema';
import {
  horariosPastilla,
  pastillas,
  tomas,
} from '@/features/pastillas/esquema';
import { sintomas } from '@/features/sintomas/esquema';
import { aIsoLocal } from '@/utils/fechas';

import type { Base } from './cliente';
import { planFusion } from './fusionCopia';

const TABLAS = {
  pastillas,
  horariosPastilla,
  episodios,
  tomas,
  electrolitos,
  agua,
  sintomas,
  mediciones,
  controles,
};
type Nombre = keyof typeof TABLAS;
type Fila = { id: string; updatedAt: string };

/** Todas las filas de todas las tablas, en texto JSON (antes de cifrar). */
export async function exportarDatos(base: Base): Promise<string> {
  const tablas: Record<string, unknown[]> = {};
  for (const nombre of Object.keys(TABLAS) as Nombre[]) {
    tablas[nombre] = await base.select().from(TABLAS[nombre]);
  }
  return JSON.stringify({
    version: 1,
    exportadaEn: aIsoLocal(new Date()),
    tablas,
  });
}

/** Restaura sin borrar nada: ver `planFusion`. El orden (pastillas antes que tomas) respeta las referencias. */
export async function fusionarDatos(base: Base, texto: string): Promise<void> {
  const copia = JSON.parse(texto) as {
    version?: number;
    tablas?: Record<string, Fila[]>;
  };
  if (copia.version !== 1 || !copia.tablas)
    throw new Error('Formato de copia no reconocido');
  for (const nombre of Object.keys(TABLAS) as Nombre[]) {
    const tabla = TABLAS[nombre];
    const locales = (await base.select().from(tabla)) as Fila[];
    const plan = planFusion(locales, copia.tablas[nombre] ?? []);
    if (plan.insertar.length > 0) {
      await base.insert(tabla).values(plan.insertar as never[]);
    }
    for (const fila of plan.actualizar) {
      await base
        .update(tabla)
        .set(fila as never)
        .where(eq(tabla.id, fila.id));
    }
  }
}
