import { aIsoLocal } from '@/utils/fechas';

import type { Pastilla, Unidad } from './esquema';

/** Lo que se ve en el formulario; la dosis es texto mientras se escribe. */
export type BorradorPastilla = {
  nombre: string;
  dosis: string;
  unidad: Unidad | null;
  horarios: string[];
  notas: string;
};

export type CampoPastilla = 'nombre' | 'dosis' | 'unidad' | 'horarios';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DOSIS = /^\d+([.,]\d+)?$/;

export const borradorVacio = (): BorradorPastilla => ({
  nombre: '',
  dosis: '',
  unidad: null,
  horarios: [],
  notas: '',
});

/** Campos que faltan o están mal. Lista vacía = se puede guardar. */
export function camposInvalidos(borrador: BorradorPastilla): CampoPastilla[] {
  const invalidos: CampoPastilla[] = [];
  const texto = borrador.dosis.trim();
  if (borrador.nombre.trim() === '') invalidos.push('nombre');
  if (!DOSIS.test(texto) || Number(texto.replace(',', '.')) <= 0) {
    invalidos.push('dosis');
  }
  if (borrador.unidad === null) invalidos.push('unidad');
  if (
    borrador.horarios.length === 0 ||
    !borrador.horarios.every((hora) => HORA.test(hora))
  ) {
    invalidos.push('horarios');
  }
  return invalidos;
}

/** Horarios sin repetir y en orden: "08:00", "20:00". */
export function ordenarHorarios(horarios: string[]): string[] {
  return [...new Set(horarios)].sort();
}

/** "08:00 · 20:00" para la lista. */
export const textoHorarios = (horarios: string[]) => horarios.join(' · ');

/** Hora del selector a texto "HH:MM". */
export function aHoraTexto(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
}

/** Texto "HH:MM" a una fecha del día indicado (para el selector). */
export function desdeHoraTexto(hora: string, dia: Date): Date {
  const [horas, minutos] = hora.split(':').map(Number);
  return new Date(
    dia.getFullYear(),
    dia.getMonth(),
    dia.getDate(),
    horas,
    minutos,
  );
}

export type CambiosPastilla = {
  nombre: string;
  dosis: number;
  unidad: Unidad;
  horarios: string;
  notas: string | null;
  updatedAt: string;
};

/** Valores a guardar, o `null` si el borrador aún tiene campos inválidos. */
export function aCambiosPastilla(
  borrador: BorradorPastilla,
  ahora: Date,
): CambiosPastilla | null {
  if (camposInvalidos(borrador).length > 0 || borrador.unidad === null) {
    return null;
  }
  const notas = borrador.notas.trim();
  return {
    nombre: borrador.nombre.trim(),
    dosis: Number(borrador.dosis.trim().replace(',', '.')),
    unidad: borrador.unidad,
    horarios: JSON.stringify(ordenarHorarios(borrador.horarios)),
    notas: notas === '' ? null : notas,
    updatedAt: aIsoLocal(ahora),
  };
}

/** Pastilla guardada a borrador para editarla. */
export function dePastilla(pastilla: Pastilla): BorradorPastilla {
  return {
    nombre: pastilla.nombre,
    dosis: String(pastilla.dosis).replace('.', ','),
    unidad: pastilla.unidad,
    horarios: JSON.parse(pastilla.horarios),
    notas: pastilla.notas ?? '',
  };
}
