import {
  aIsoLocal,
  desdeIsoLocal,
  formatearHora,
  tituloDia,
} from '@/utils/fechas';
import { TOAST_DURATION_MS } from '@/utils/toast';

import type { Episodio, NuevoEpisodio, TipoEpisodio } from './esquema';

/** Episodio recién guardado: la fila lista para insertar. */
export function nuevoEpisodio(
  tipo: TipoEpisodio,
  id: string,
  ahora: Date,
): NuevoEpisodio {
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

const nombreTipo = (tipo: TipoEpisodio) =>
  tipo === 'desmayo' ? 'Desmayo' : 'Casi desmayo';

/** Texto del aviso: "Desmayo registrado a las 14:32". */
export function mensajeGuardado(tipo: TipoEpisodio, hora: Date): string {
  return `${nombreTipo(tipo)} registrado a las ${formatearHora(hora)}`;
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

export type DiaDeEpisodios = {
  /** Día en ISO (`2026-12-08`), sirve de clave. */
  dia: string;
  titulo: string;
  filas: { id: string; texto: string }[];
};

/** Agrupa por día, lo más nuevo primero: "Desmayo · 14:32". */
export function agruparPorDia(
  lista: Pick<Episodio, 'id' | 'tipo' | 'ocurridoEn'>[],
  ahora: Date,
): DiaDeEpisodios[] {
  const dias: DiaDeEpisodios[] = [];
  const ordenados = [...lista].sort((a, b) =>
    b.ocurridoEn.localeCompare(a.ocurridoEn),
  );
  for (const episodio of ordenados) {
    const dia = episodio.ocurridoEn.slice(0, 10);
    let grupo = dias[dias.length - 1];
    if (grupo?.dia !== dia) {
      grupo = { dia, titulo: tituloDia(desdeIsoLocal(dia), ahora), filas: [] };
      dias.push(grupo);
    }
    const hora = formatearHora(desdeIsoLocal(episodio.ocurridoEn));
    grupo.filas.push({
      id: episodio.id,
      texto: `${nombreTipo(episodio.tipo)} · ${hora}`,
    });
  }
  return dias;
}
