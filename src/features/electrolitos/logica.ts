import { aIsoLocal, formatearHora } from '@/utils/fechas';

import type { Electrolito, NuevoElectrolito, TipoElectrolito } from './esquema';

export const ETIQUETA_TIPO: Record<TipoElectrolito, string> = {
  capsula: 'Cápsula efervescente',
  bebida: 'Bebida',
};

/** Registro nuevo de un electrolito tomado ahora. Un nombre vacío queda como null. */
export function nuevoElectrolito(
  tipo: TipoElectrolito,
  nombre: string,
  id: string,
  ahora: Date,
): NuevoElectrolito {
  const limpio = nombre.trim();
  const iso = aIsoLocal(ahora);
  return {
    id,
    tipo,
    nombre: limpio === '' ? null : limpio,
    ocurridoEn: iso,
    createdAt: iso,
    updatedAt: iso,
  };
}

/** "14:32 · Suerox" o "14:32 · Cápsula efervescente" para la lista del día. */
export function textoElectrolito(electrolito: Electrolito): string {
  const hora = formatearHora(new Date(electrolito.ocurridoEn));
  const etiqueta = ETIQUETA_TIPO[electrolito.tipo];
  return electrolito.nombre
    ? `${hora} · ${electrolito.nombre}`
    : `${hora} · ${etiqueta}`;
}
