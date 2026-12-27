import { separar } from '@/features/controles/logica';
import type { Control } from '@/features/controles/esquema';
import {
  deEpisodio,
  NOMBRE_ACTIVIDAD,
  NOMBRE_SINTOMA,
} from '@/features/episodios/detalle';
import type { Episodio } from '@/features/episodios/esquema';
import { POSICIONES, type Medicion } from '@/features/mediciones/esquema';
import { NOMBRE_POSICION } from '@/features/mediciones/logica';
import { aIsoLocal } from '@/utils/fechas';

/** Días ISO (`2026-12-22`), ambos incluidos. */
export type Rango = { desde: string; hasta: string };

export type Seleccion =
  { atajo: 7 | 30 | 90 | 'control' } | ({ atajo: 'fechas' } & Rango);

/** Día del control (tipo `control`) pasado más reciente, o `null`. */
export function ultimoControl(
  controles: Control[],
  ahora: Date,
): string | null {
  const { pasados } = separar(controles, ahora);
  return pasados.find((c) => c.tipo === 'control')?.dia ?? null;
}

export function rangoDe(
  seleccion: Seleccion,
  controles: Control[],
  ahora: Date,
): Rango {
  if (seleccion.atajo === 'fechas') {
    return { desde: seleccion.desde, hasta: seleccion.hasta };
  }
  const haceDias = (dias: number) =>
    aIsoLocal(
      new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - dias),
    ).slice(0, 10);
  const desde =
    seleccion.atajo === 'control'
      ? (ultimoControl(controles, ahora) ?? haceDias(29))
      : haceDias(seleccion.atajo - 1);
  return { desde, hasta: haceDias(0) };
}

const enRango = (iso: string, { desde, hasta }: Rango) => {
  const dia = iso.slice(0, 10);
  return dia >= desde && dia <= hasta;
};

const PARTES = [
  { nombre: 'Madrugada (00 a 06)', desde: 0 },
  { nombre: 'Mañana (06 a 12)', desde: 6 },
  { nombre: 'Tarde (12 a 20)', desde: 12 },
  { nombre: 'Noche (20 a 00)', desde: 20 },
];

/** "De pie: 3 de 5 con detalle", lo más frecuente primero. */
function frecuencias<T extends string>(
  respuestas: T[][],
  nombres: Record<T, string>,
): string[] {
  const cuenta = new Map<T, number>();
  for (const valor of respuestas.flat()) {
    cuenta.set(valor, (cuenta.get(valor) ?? 0) + 1);
  }
  return [...cuenta]
    .sort((a, b) => b[1] - a[1])
    .map(([v, n]) => `${nombres[v]}: ${n} de ${respuestas.length} con detalle`);
}

function siNo(titulo: string, respuestas: (boolean | null)[]): string {
  const conDetalle = respuestas.filter((r) => typeof r === 'boolean');
  return conDetalle.length === 0
    ? `${titulo}: sin detalle`
    : `${titulo}: ${conDetalle.filter(Boolean).length} de ${conDetalle.length} con detalle`;
}

/** La lista ya viene sin borrados (`listarEpisodios`). */
export function resumirEpisodios(lista: Episodio[], rango: Rango) {
  const episodios = lista.filter((e) => enRango(e.ocurridoEn, rango));
  const detalles = episodios.map(deEpisodio);
  const horas = detalles.map((d) => d.ocurridoEn.getHours());
  return {
    desmayos: episodios.filter((e) => e.tipo === 'desmayo').length,
    casiDesmayos: episodios.filter((e) => e.tipo === 'casiDesmayo').length,
    dias: new Set(episodios.map((e) => e.ocurridoEn.slice(0, 10))).size,
    partes: PARTES.map(({ nombre, desde }, i) => {
      const hasta = PARTES[i + 1]?.desde ?? 24;
      return `${nombre}: ${horas.filter((h) => h >= desde && h < hasta).length}`;
    }),
    actividades: frecuencias(
      detalles.flatMap((d) => (d.actividad ? [[d.actividad]] : [])),
      NOMBRE_ACTIVIDAD,
    ),
    sintomas: frecuencias(
      detalles.flatMap((d) => (d.sintomas.length ? [d.sintomas] : [])),
      NOMBRE_SINTOMA,
    ),
    golpe: siNo(
      'Con golpe',
      detalles.map((d) => d.golpe),
    ),
    calor: siNo(
      'Con calor',
      detalles.map((d) => d.calor),
    ),
  };
}

/** Promedio, mínimo y máximo, o `null` sin datos. Coma decimal. */
function cifras(valores: (number | null)[], decimales = 0) {
  const datos = valores.filter((v) => v !== null);
  if (datos.length === 0) return null;
  const texto = (n: number) =>
    String(Number(n.toFixed(decimales))).replace('.', ',');
  const suma = datos.reduce((total, v) => total + v, 0);
  return {
    promedio: texto(suma / datos.length),
    minimo: texto(Math.min(...datos)),
    maximo: texto(Math.max(...datos)),
    cantidad: datos.length === 1 ? '1 medición' : `${datos.length} mediciones`,
  };
}

export type Grupo = { titulo: string; lineas: string[] };

const linea = (c: NonNullable<ReturnType<typeof cifras>>) =>
  `promedio ${c.promedio}, mín. ${c.minimo}, máx. ${c.maximo}`;

/** Presión y pulso por posición; el resto, todo junto. Sin borrados. */
export function resumirMediciones(lista: Medicion[], rango: Rango) {
  const mediciones = lista.filter((m) => enRango(m.ocurridoEn, rango));
  const posiciones: Grupo[] = [...POSICIONES, null].flatMap((posicion) => {
    const del = mediciones.filter((m) => m.posicion === posicion);
    const alta = cifras(del.map((m) => m.presionAlta));
    const baja = cifras(del.map((m) => m.presionBaja));
    const pulso = cifras(del.map((m) => m.pulso));
    const lineas = [
      ...(alta && baja
        ? [
            `Presión en mmHg (${alta.cantidad})`,
            `Alta: ${linea(alta)}`,
            `Baja: ${linea(baja)}`,
          ]
        : []),
      ...(pulso
        ? [`Pulso en lpm (${pulso.cantidad})`, `Pulso: ${linea(pulso)}`]
        : []),
    ];
    const titulo = posicion ? NOMBRE_POSICION[posicion] : 'Sin posición';
    return lineas.length ? [{ titulo, lineas }] : [];
  });
  const otras: Grupo[] = (
    [
      ['Saturación', 'saturacion', '%', 0],
      ['Temperatura', 'temperatura', '°C', 1],
      ['Peso', 'peso', 'kg', 1],
    ] as const
  ).flatMap(([nombre, campo, unidad, decimales]) => {
    const c = cifras(
      mediciones.map((m) => m[campo]),
      decimales,
    );
    return c
      ? [
          {
            titulo: nombre,
            lineas: [`En ${unidad} (${c.cantidad})`, `Valores: ${linea(c)}`],
          },
        ]
      : [];
  });
  return [...posiciones, ...otras];
}
