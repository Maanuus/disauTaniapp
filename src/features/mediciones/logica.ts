import { aIsoLocal, desdeIsoLocal, tituloDia } from '@/utils/fechas';

import type { Medicion, Posicion } from './esquema';

export const CAMPOS = [
  'presionAlta',
  'presionBaja',
  'pulso',
  'saturacion',
  'temperatura',
  'peso',
] as const;
export type Campo = (typeof CAMPOS)[number];

/**
 * Límites para detectar un número mal escrito. No son rangos médicos: la app
 * no opina si un valor es normal, y nunca impide guardarlo.
 */
const LIMITES: Record<Campo, readonly [min: number, max: number]> = {
  presionAlta: [40, 300],
  presionBaja: [40, 300],
  pulso: [20, 250],
  saturacion: [50, 100],
  temperatura: [30, 45],
  peso: [20, 300],
};
const CON_DECIMALES: readonly Campo[] = ['temperatura', 'peso'];

export const NOMBRE_POSICION: Record<Posicion, string> = {
  acostada: 'Acostada',
  sentada: 'Sentada',
  dePie: 'De pie',
};

/** Lo que se ve en el formulario: los números, tal como se escriben. */
export type Borrador = Record<Campo, string> & {
  /** `null` = ahora: la hora se toma al guardar. */
  ocurridoEn: Date | null;
  posicion: Posicion | null;
  notas: string;
};

export const BORRADOR_VACIO: Borrador = {
  presionAlta: '',
  presionBaja: '',
  pulso: '',
  saturacion: '',
  temperatura: '',
  peso: '',
  ocurridoEn: null,
  posicion: null,
  notas: '',
};

const conComa = (n: number) => String(n).replace('.', ',');

/** `null` si está vacío, `NaN` si no es un número válido para ese campo. */
function leer(campo: Campo, texto: string): number | null {
  const limpio = texto.trim();
  if (limpio === '') return null;
  const formato = CON_DECIMALES.includes(campo)
    ? /^\d+([.,]\d{1,2})?$/
    : /^\d+$/;
  return formato.test(limpio) ? Number(limpio.replace(',', '.')) : NaN;
}

export type Revision = {
  /** No se puede guardar hasta corregirlo. */
  errores: Partial<Record<Campo, string>>;
  /** Suaves: se muestran, pero no impiden guardar. */
  avisos: Partial<Record<Campo, string>>;
  vacio: boolean;
};

export function revisar(borrador: Borrador): Revision {
  const errores: Revision['errores'] = {};
  const avisos: Revision['avisos'] = {};
  for (const campo of CAMPOS) {
    const valor = leer(campo, borrador[campo]);
    if (valor === null) continue;
    const [min, max] = LIMITES[campo];
    if (Number.isNaN(valor)) {
      errores[campo] = CON_DECIMALES.includes(campo)
        ? 'Escribe solo el número, con coma si hace falta.'
        : 'Escribe solo el número, sin decimales.';
    } else if (valor < min || valor > max) {
      avisos[campo] = `${conComa(valor)} es poco común. ¿Está bien escrito?`;
    }
  }
  const alta = leer('presionAlta', borrador.presionAlta);
  const baja = leer('presionBaja', borrador.presionBaja);
  if (alta !== null && baja === null) {
    errores.presionBaja = 'Falta la presión baja.';
  } else if (alta === null && baja !== null) {
    errores.presionAlta = 'Falta la presión alta.';
  } else if (alta !== null && baja !== null && baja >= alta) {
    avisos.presionBaja =
      'La baja suele ser menor que la alta. ¿Está bien escrito?';
  }
  return {
    errores,
    avisos,
    vacio: CAMPOS.every((campo) => borrador[campo].trim() === ''),
  };
}

/** La posición solo importa para presión, pulso y saturación. */
export function llevaPosicion(borrador: Borrador): boolean {
  return (['presionAlta', 'presionBaja', 'pulso', 'saturacion'] as const).some(
    (campo) => borrador[campo].trim() !== '',
  );
}

/** Columnas a guardar, desde un borrador sin errores (ver `revisar`). */
export function aCambios(borrador: Borrador, ahora: Date) {
  return {
    ocurridoEn: aIsoLocal(borrador.ocurridoEn ?? ahora),
    presionAlta: leer('presionAlta', borrador.presionAlta),
    presionBaja: leer('presionBaja', borrador.presionBaja),
    pulso: leer('pulso', borrador.pulso),
    saturacion: leer('saturacion', borrador.saturacion),
    temperatura: leer('temperatura', borrador.temperatura),
    peso: leer('peso', borrador.peso),
    posicion: llevaPosicion(borrador) ? borrador.posicion : null,
    notas: borrador.notas.trim() || null,
    updatedAt: aIsoLocal(ahora),
  };
}

export function nuevaMedicion(
  id: string,
  borrador: Borrador,
  ahora: Date,
): Medicion {
  return {
    id,
    ...aCambios(borrador, ahora),
    minutoDePie: null,
    testId: null,
    createdAt: aIsoLocal(ahora),
    deletedAt: null,
  };
}

/** Lee la medición guardada para el formulario. */
export function deMedicion(medicion: Medicion): Borrador {
  const texto = (campo: Campo) => {
    const valor = medicion[campo];
    return valor === null ? '' : conComa(valor);
  };
  return {
    presionAlta: texto('presionAlta'),
    presionBaja: texto('presionBaja'),
    pulso: texto('pulso'),
    saturacion: texto('saturacion'),
    temperatura: texto('temperatura'),
    peso: texto('peso'),
    ocurridoEn: desdeIsoLocal(medicion.ocurridoEn),
    posicion: medicion.posicion,
    notas: medicion.notas ?? '',
  };
}

/** "De pie" o, si viene del test guiado, "De pie, 3 min". */
function textoPosicion({ posicion, minutoDePie }: Medicion): string {
  if (posicion === null) return '';
  return posicion === 'dePie' && minutoDePie !== null
    ? `${NOMBRE_POSICION.dePie}, ${minutoDePie} min`
    : NOMBRE_POSICION[posicion];
}

/** "110/70 mmHg · 72 lpm · 36,5 °C · De pie". */
export function textoMedicion(m: Medicion): string {
  return [
    m.presionAlta !== null && `${m.presionAlta}/${m.presionBaja} mmHg`,
    m.pulso !== null && `${m.pulso} lpm`,
    m.saturacion !== null && `${m.saturacion} %`,
    m.temperatura !== null && `${conComa(m.temperatura)} °C`,
    m.peso !== null && `${conComa(m.peso)} kg`,
    m.posicion !== null && textoPosicion(m),
  ]
    .filter(Boolean)
    .join(' · ');
}

export type DiaDeMediciones = {
  dia: string;
  titulo: string;
  mediciones: Medicion[];
};

/** Agrupa por día una lista que ya viene ordenada. */
export function agruparPorDia(
  lista: Medicion[],
  ahora: Date,
): DiaDeMediciones[] {
  const dias = [...new Set(lista.map((m) => m.ocurridoEn.slice(0, 10)))];
  return dias.map((dia) => ({
    dia,
    titulo: tituloDia(desdeIsoLocal(dia), ahora),
    mediciones: lista.filter((m) => m.ocurridoEn.startsWith(dia)),
  }));
}
