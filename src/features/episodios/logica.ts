import { aIsoLocal, formatearHora } from '@/utils/fechas';
import { TOAST_DURATION_MS } from '@/utils/toast';

import type { Episodio, TipoEpisodio } from './esquema';

/** Episodio recién guardado: la fila lista para insertar. */
export function nuevoEpisodio(
  tipo: TipoEpisodio,
  id: string,
  ahora: Date,
): Episodio {
  const iso = aIsoLocal(ahora);
  return {
    id,
    tipo,
    ocurridoEn: iso,
    createdAt: iso,
    updatedAt: iso,
    deletedAt: null,
  };
}

/** Texto del aviso: "Desmayo registrado a las 14:32". */
export function mensajeGuardado(tipo: TipoEpisodio, hora: Date): string {
  const nombre = tipo === 'desmayo' ? 'Desmayo' : 'Casi desmayo';
  return `${nombre} registrado a las ${formatearHora(hora)}`;
}

export type UltimoEpisodio = { id: string; tipo: TipoEpisodio; hora: Date };

/**
 * Un toque repetido (mismo tipo mientras el aviso sigue en pantalla) no crea
 * otro episodio: la mano puede temblar. Otro tipo sí cuenta.
 */
export function esToqueRepetido(
  ultimo: UltimoEpisodio | null,
  tipo: TipoEpisodio,
  ahora: Date,
): boolean {
  return (
    ultimo !== null &&
    ultimo.tipo === tipo &&
    ahora.getTime() - ultimo.hora.getTime() < TOAST_DURATION_MS
  );
}
