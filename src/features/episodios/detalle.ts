import { aIsoLocal, desdeIsoLocal } from '@/utils/fechas';

import type { Actividad, Episodio, Sintoma, TipoEpisodio } from './esquema';

export const NOMBRE_ACTIVIDAD: Record<Actividad, string> = {
  dePie: 'De pie',
  caminando: 'Caminando',
  sentada: 'Sentada',
  enLaMicro: 'En la micro',
  ducha: 'Ducha',
  ejercicio: 'Ejercicio',
  despuesDeComer: 'Después de comer',
  acostada: 'Acostada',
};
export const NOMBRE_SINTOMA: Record<Sintoma, string> = {
  mareo: 'Mareo',
  visionBorrosa: 'Visión borrosa',
  sudor: 'Sudor',
  nauseas: 'Náuseas',
  palpitaciones: 'Palpitaciones',
  zumbido: 'Zumbido en los oídos',
  debilidad: 'Debilidad',
};

/** El casi desmayo no lleva duración: no se muestra ni se guarda. */
export function llevaDuracion(tipo: TipoEpisodio): boolean {
  return tipo === 'desmayo';
}

/** Alterna un valor en una selección múltiple (chips). */
export function alternar<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor)
    ? lista.filter((item) => item !== valor)
    : [...lista, valor];
}

/** Cambia solo la fecha, conservando la hora que ya estaba. */
export function conFecha(actual: Date, elegida: Date): Date {
  return new Date(
    elegida.getFullYear(),
    elegida.getMonth(),
    elegida.getDate(),
    actual.getHours(),
    actual.getMinutes(),
  );
}

/** Cambia solo la hora, conservando la fecha que ya estaba. */
export function conHora(actual: Date, elegida: Date): Date {
  return new Date(
    actual.getFullYear(),
    actual.getMonth(),
    actual.getDate(),
    elegida.getHours(),
    elegida.getMinutes(),
  );
}

/** No se puede registrar un episodio en el futuro: se ajusta al límite. */
export function hastaAhora(fecha: Date, ahora: Date): Date {
  return fecha.getTime() > ahora.getTime() ? ahora : fecha;
}

/** Lo que se ve en el formulario de detalle. */
export type Detalle = Pick<
  Episodio,
  | 'tipo'
  | 'duracion'
  | 'actividad'
  | 'calor'
  | 'golpe'
  | 'regla'
  | 'recuperacion'
> & {
  ocurridoEn: Date;
  sintomas: Sintoma[];
  /** Texto del formulario: vacío = sin notas (se guarda como null). */
  notas: string;
};

/** Lee el episodio guardado para el formulario. */
export function deEpisodio(episodio: Episodio): Detalle {
  return {
    tipo: episodio.tipo,
    ocurridoEn: desdeIsoLocal(episodio.ocurridoEn),
    duracion: episodio.duracion,
    actividad: episodio.actividad,
    sintomas: episodio.sintomas ? JSON.parse(episodio.sintomas) : [],
    calor: episodio.calor,
    golpe: episodio.golpe,
    regla: episodio.regla,
    recuperacion: episodio.recuperacion,
    notas: episodio.notas ?? '',
  };
}

/**
 * Valores a guardar: lo vacío queda `null` (sin dato), no texto vacío.
 * Las notas van sin espacios sobrantes.
 */
export function aCambios(detalle: Detalle, ahora: Date) {
  const notas = detalle.notas.trim();
  return {
    tipo: detalle.tipo,
    ocurridoEn: aIsoLocal(detalle.ocurridoEn),
    duracion: llevaDuracion(detalle.tipo) ? detalle.duracion : null,
    actividad: detalle.actividad,
    sintomas:
      detalle.sintomas.length > 0 ? JSON.stringify(detalle.sintomas) : null,
    calor: detalle.calor,
    golpe: detalle.golpe,
    regla: detalle.regla,
    recuperacion: detalle.recuperacion,
    notas: notas === '' ? null : notas,
    updatedAt: aIsoLocal(ahora),
  };
}
