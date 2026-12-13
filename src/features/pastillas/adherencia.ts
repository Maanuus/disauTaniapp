import { aIsoLocal, desdeIsoLocal } from '@/utils/fechas';

import type { HorarioPastilla, Pastilla, Toma } from './esquema';
import { aDia, tocaElDia, type Horario } from './logica';

export type Periodo = 'semana' | 'mes';

export type Conteo = { tomadas: number; total: number };
export type DiaAdherencia = Conteo & { dia: string };
export type Adherencia = Conteo & {
  dias: DiaAdherencia[];
  pastillas: (Conteo & { id: string; nombre: string })[];
};

/** Días de la semana (lunes a domingo) o del mes; `atras` = cuántos períodos antes. */
export function diasDelPeriodo(
  periodo: Periodo,
  atras: number,
  ahora: Date,
): string[] {
  const anio = ahora.getFullYear();
  const mes = ahora.getMonth();
  // El lunes es el día 0 de la semana.
  const lunes = ahora.getDate() - ((ahora.getDay() + 6) % 7) - atras * 7;
  const [primero, cuantos] =
    periodo === 'semana'
      ? [new Date(anio, mes, lunes), 7]
      : [
          new Date(anio, mes - atras, 1),
          new Date(anio, mes - atras + 1, 0).getDate(),
        ];
  return Array.from({ length: cuantos }, (_, i) =>
    aDia(
      new Date(
        primero.getFullYear(),
        primero.getMonth(),
        primero.getDate() + i,
      ),
    ),
  );
}

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

/** "7/12 al 13/12" o "Diciembre 2026". */
export function tituloPeriodo(periodo: Periodo, dias: string[]): string {
  const primero = desdeIsoLocal(dias[0]);
  if (periodo === 'mes') {
    return `${MESES[primero.getMonth()]} ${primero.getFullYear()}`;
  }
  const corto = (f: Date) => `${f.getDate()}/${f.getMonth() + 1}`;
  return `${corto(primero)} al ${corto(desdeIsoLocal(dias[dias.length - 1]))}`;
}

type Version = Horario & { desde: string };

/** Las versiones de una pastilla en orden; sin historial, el horario actual. */
function versiones(
  pastilla: Pastilla,
  historial: HorarioPastilla[],
): Version[] {
  const propias = historial
    .filter((h) => h.pastillaId === pastilla.id)
    .sort((a, b) => a.desde.localeCompare(b.desde));
  return propias.length > 0
    ? propias
    : [{ ...pastilla, desde: pastilla.createdAt }];
}

/** Las tomas que ya debían ocurrir en esos días, con las respondidas. */
function programadas(
  pastilla: Pastilla,
  historial: HorarioPastilla[],
  respondidas: Toma[],
  dias: string[],
  hasta: string,
): Set<string> {
  const lista = versiones(pastilla, historial);
  const salida = new Set<string>();
  lista.forEach((version, i) => {
    const fin = lista[i + 1]?.desde;
    for (const dia of dias) {
      if (!tocaElDia(version, dia)) continue;
      for (const hora of JSON.parse(version.horarios) as string[]) {
        const cuando = `${dia}T${hora}:00`;
        if (
          cuando >= version.desde &&
          (!fin || cuando < fin) &&
          cuando <= hasta &&
          (!pastilla.deletedAt || cuando < pastilla.deletedAt)
        ) {
          salida.add(cuando);
        }
      }
    }
  });
  // Lo respondido cuenta siempre: una toma adelantada, o de un horario ya cambiado.
  const enRango = new Set(dias);
  for (const toma of respondidas) {
    if (enRango.has(toma.programadaPara.slice(0, 10))) {
      salida.add(toma.programadaPara);
    }
  }
  return salida;
}

/** Tomas "Tomada" sobre las que ya tocaban, por día y por pastilla. */
export function adherencia(
  pastillas: Pastilla[],
  historial: HorarioPastilla[],
  tomas: Toma[],
  dias: string[],
  ahora: Date,
): Adherencia {
  const hasta = aIsoLocal(ahora);
  const porDia = new Map<string, DiaAdherencia>(
    dias.map((dia) => [dia, { dia, tomadas: 0, total: 0 }]),
  );
  const resumen: Adherencia['pastillas'] = [];
  for (const pastilla of pastillas) {
    const propias = tomas.filter((t) => t.pastillaId === pastilla.id);
    const tomadas = new Set(
      propias.filter((t) => t.estado === 'tomada').map((t) => t.programadaPara),
    );
    const conteo = {
      id: pastilla.id,
      nombre: pastilla.nombre,
      tomadas: 0,
      total: 0,
    };
    for (const cuando of programadas(
      pastilla,
      historial,
      propias,
      dias,
      hasta,
    )) {
      const dia = porDia.get(cuando.slice(0, 10))!;
      const tomada = tomadas.has(cuando) ? 1 : 0;
      dia.total += 1;
      dia.tomadas += tomada;
      conteo.total += 1;
      conteo.tomadas += tomada;
    }
    if (conteo.total > 0) resumen.push(conteo);
  }
  return {
    tomadas: resumen.reduce((suma, p) => suma + p.tomadas, 0),
    total: resumen.reduce((suma, p) => suma + p.total, 0),
    dias: [...porDia.values()],
    pastillas: resumen.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  };
}

/** Primer día con datos posibles: antes de eso no hay nada que mirar. */
export function primerDia(pastillas: Pastilla[]): string | null {
  return pastillas.map((p) => p.createdAt.slice(0, 10)).sort()[0] ?? null;
}
