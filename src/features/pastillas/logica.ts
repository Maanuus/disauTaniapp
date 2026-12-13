import { aIsoLocal } from '@/utils/fechas';

import type {
  EstadoRegistro,
  NuevaToma,
  Pastilla,
  Repeticion,
  Toma,
  Unidad,
} from './esquema';

/** Lo que se ve en el formulario; la dosis es texto mientras se escribe. */
export type BorradorPastilla = {
  nombre: string;
  dosis: string;
  unidad: Unidad | null;
  horarios: string[];
  repeticion: Repeticion;
  /** Lunes = 1 … domingo = 7; solo se usa si es semanal. */
  diasSemana: number[];
  /** "AAAA-MM-DD"; solo se usa si es día por medio. */
  inicio: string | null;
  /** "AAAA-MM-DD", opcional. */
  termino: string | null;
  notas: string;
  /** Cuántas quedan; vacío = no lleva stock. */
  stock: string;
  porToma: string;
  /** Lo mostrado al abrir: si no cambia, se conserva el conteo guardado. */
  conteo: {
    texto: string;
    stock: number;
    porToma: number;
    stockDesde: string;
  } | null;
};

export type CampoPastilla =
  | 'nombre'
  | 'dosis'
  | 'unidad'
  | 'horarios'
  | 'dias'
  | 'inicio'
  | 'termino'
  | 'stock'
  | 'porToma';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DOSIS = /^\d+([.,]\d+)?$/;

const aNumero = (texto: string) => Number(texto.trim().replace(',', '.'));
const aTexto = (numero: number) => String(numero).replace('.', ',');

export const borradorVacio = (): BorradorPastilla => ({
  nombre: '',
  dosis: '',
  unidad: null,
  horarios: [],
  repeticion: 'diaria',
  diasSemana: [],
  inicio: null,
  termino: null,
  notas: '',
  stock: '',
  porToma: '1',
  conteo: null,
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
  if (borrador.repeticion === 'semanal' && borrador.diasSemana.length === 0) {
    invalidos.push('dias');
  }
  if (borrador.repeticion === 'diaMedio' && borrador.inicio === null) {
    invalidos.push('inicio');
  }
  if (
    borrador.termino !== null &&
    borrador.inicio !== null &&
    borrador.termino < borrador.inicio
  ) {
    invalidos.push('termino');
  }
  if (borrador.stock.trim() !== '') {
    if (!DOSIS.test(borrador.stock.trim())) invalidos.push('stock');
    const porToma = borrador.porToma.trim();
    if (!DOSIS.test(porToma) || aNumero(porToma) <= 0) {
      invalidos.push('porToma');
    }
  }
  return invalidos;
}

/** "AAAA-MM-DD" de una fecha local. */
export const aDia = (fecha: Date) => aIsoLocal(fecha).slice(0, 10);

const aMilisUtc = (dia: string) => {
  const [anio, mes, dia2] = dia.split('-').map(Number);
  return Date.UTC(anio, mes - 1, dia2);
};

/** Días enteros entre dos "AAAA-MM-DD"; en UTC, el cambio de hora no lo altera. */
const diasEntre = (desde: string, hasta: string) =>
  Math.round((aMilisUtc(hasta) - aMilisUtc(desde)) / 86_400_000);

/** Lunes = 1 … domingo = 7. */
const diaDeLaSemana = (dia: string) => {
  const js = new Date(aMilisUtc(dia)).getUTCDay();
  return js === 0 ? 7 : js;
};

/** Lo que define cuándo se toma una pastilla. */
export type Horario = Pick<
  Pastilla,
  'horarios' | 'repeticion' | 'diasSemana' | 'inicio' | 'termino'
>;

/** Si cambió algo que mueve las tomas (repetición null = diaria). */
export const cambiaElHorario = (antes: Horario, despues: Horario) =>
  antes.horarios !== despues.horarios ||
  (antes.repeticion ?? 'diaria') !== (despues.repeticion ?? 'diaria') ||
  antes.diasSemana !== despues.diasSemana ||
  antes.inicio !== despues.inicio ||
  antes.termino !== despues.termino;

/** Si la pastilla toca ese día ("AAAA-MM-DD"). Repetición null = diaria. */
export function tocaElDia(pastilla: Horario, dia: string): boolean {
  if (pastilla.inicio && dia < pastilla.inicio) return false;
  if (pastilla.termino && dia > pastilla.termino) return false;
  if (pastilla.repeticion === 'diaMedio') {
    return (
      pastilla.inicio !== null && diasEntre(pastilla.inicio, dia) % 2 === 0
    );
  }
  if (pastilla.repeticion === 'semanal') {
    const dias = JSON.parse(pastilla.diasSemana ?? '[]') as number[];
    return dias.includes(diaDeLaSemana(dia));
  }
  return true;
}

const DIAS_CORTOS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** "AAAA-MM-DD" a "dd/mm/aaaa". */
export const aFechaTexto = (dia: string) =>
  `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}`;

/** Cómo se repite, para la lista: "Lun · Mié · Vie", "Día por medio desde 08/12/2026"... */
export function textoRepeticion(
  pastilla: Pick<Pastilla, 'repeticion' | 'diasSemana' | 'inicio' | 'termino'>,
): string {
  let base = 'Todos los días';
  if (pastilla.repeticion === 'diaMedio') {
    base = pastilla.inicio
      ? `Día por medio desde ${aFechaTexto(pastilla.inicio)}`
      : 'Día por medio';
  } else if (pastilla.repeticion === 'semanal') {
    const dias = JSON.parse(pastilla.diasSemana ?? '[]') as number[];
    base = dias.map((d) => DIAS_CORTOS[d]).join(' · ');
  }
  return pastilla.termino
    ? `${base} · hasta ${aFechaTexto(pastilla.termino)}`
    : base;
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
  repeticion: Repeticion;
  diasSemana: string | null;
  inicio: string | null;
  termino: string | null;
  stock: number | null;
  porToma: number | null;
  stockDesde: string | null;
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
  // Solo se guarda lo que aplica a la repetición elegida.
  return {
    nombre: borrador.nombre.trim(),
    dosis: Number(borrador.dosis.trim().replace(',', '.')),
    unidad: borrador.unidad,
    horarios: JSON.stringify(ordenarHorarios(borrador.horarios)),
    notas: notas === '' ? null : notas,
    repeticion: borrador.repeticion,
    diasSemana:
      borrador.repeticion === 'semanal'
        ? JSON.stringify([...borrador.diasSemana].sort())
        : null,
    inicio: borrador.repeticion === 'diaMedio' ? borrador.inicio : null,
    termino: borrador.termino,
    ...aStock(borrador, ahora),
    updatedAt: aIsoLocal(ahora),
  };
}

/** Un conteo nuevo solo si cambió la cantidad o el uso por toma. */
function aStock(borrador: BorradorPastilla, ahora: Date) {
  const { conteo } = borrador;
  if (borrador.stock.trim() === '') {
    return { stock: null, porToma: null, stockDesde: null };
  }
  const porToma = aNumero(borrador.porToma);
  if (conteo && borrador.stock === conteo.texto && porToma === conteo.porToma) {
    return { stock: conteo.stock, porToma, stockDesde: conteo.stockDesde };
  }
  return {
    stock: aNumero(borrador.stock),
    porToma,
    stockDesde: aIsoLocal(ahora),
  };
}

/** Pastilla guardada a borrador para editarla. `quedan` es lo que se muestra. */
export function dePastilla(
  pastilla: Pastilla,
  quedan: number | null = pastilla.stock,
): BorradorPastilla {
  const texto = quedan === null ? '' : aTexto(quedan);
  const { stock, porToma, stockDesde } = pastilla;
  return {
    nombre: pastilla.nombre,
    dosis: String(pastilla.dosis).replace('.', ','),
    unidad: pastilla.unidad,
    horarios: JSON.parse(pastilla.horarios),
    repeticion: pastilla.repeticion ?? 'diaria',
    diasSemana: JSON.parse(pastilla.diasSemana ?? '[]'),
    inicio: pastilla.inicio,
    termino: pastilla.termino,
    notas: pastilla.notas ?? '',
    stock: texto,
    porToma: porToma === null ? '1' : aTexto(porToma),
    conteo:
      stock !== null && porToma !== null && stockDesde !== null
        ? { texto, stock, porToma, stockDesde }
        : null,
  };
}

export type EstadoToma = 'pendiente' | 'tomada' | 'omitida' | 'perdida';

/** Una toma del día: un horario de una pastilla, con su estado calculado. */
export type FilaToma = {
  pastillaId: string;
  nombre: string;
  dosis: string;
  programadaPara: string;
  hora: string;
  /** Id de la fila guardada, o null si todavía no se respondió. */
  tomaId: string | null;
  estado: EstadoToma;
  /** Hora en que se marcó, solo si hay registro. */
  registradaEn: string | null;
};

/** Toma pendiente o perdida, según la hora; las respondidas siguen su estado. */
export function tomasDelDia(
  pastillas: Pastilla[],
  registros: Toma[],
  ahora: Date,
): FilaToma[] {
  const ahoraIso = aIsoLocal(ahora);
  const dia = ahoraIso.slice(0, 10);
  const porClave = new Map(
    registros.map((r) => [`${r.pastillaId}|${r.programadaPara}`, r]),
  );
  const filas: FilaToma[] = [];
  for (const pastilla of pastillas) {
    if (!tocaElDia(pastilla, dia)) continue;
    for (const hora of JSON.parse(pastilla.horarios) as string[]) {
      const programadaPara = `${dia}T${hora}:00`;
      const registro = porClave.get(`${pastilla.id}|${programadaPara}`);
      filas.push({
        pastillaId: pastilla.id,
        nombre: pastilla.nombre,
        dosis: `${String(pastilla.dosis).replace('.', ',')} ${pastilla.unidad}`,
        programadaPara,
        hora,
        tomaId: registro?.id ?? null,
        estado: registro
          ? registro.estado
          : programadaPara < ahoraIso
            ? 'perdida'
            : 'pendiente',
        registradaEn: registro?.registradaEn ?? null,
      });
    }
  }
  return filas.sort(
    (a, b) =>
      a.programadaPara.localeCompare(b.programadaPara) ||
      a.nombre.localeCompare(b.nombre, 'es'),
  );
}

/** Registro nuevo de una toma respondida ahora. */
export function nuevaToma(
  pastillaId: string,
  programadaPara: string,
  estado: EstadoRegistro,
  id: string,
  ahora: Date,
): NuevaToma {
  const iso = aIsoLocal(ahora);
  return {
    id,
    pastillaId,
    programadaPara,
    estado,
    registradaEn: iso,
    createdAt: iso,
    updatedAt: iso,
  };
}
