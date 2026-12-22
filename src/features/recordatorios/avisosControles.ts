import type { Control, TipoControl } from '@/features/controles/esquema';
import { aIsoLocal, desdeIsoLocal } from '@/utils/fechas';

import { DIAS_DE_AVISOS } from './logica';

const HORA_DIA_ANTERIOR = '10:00';
const HORAS_ANTES = 2;
/** Tope de avisos de controles, para no quitarle su lugar a las pastillas. */
export const MAXIMO_AVISOS_CONTROLES = 20;

export type AvisoControl = {
  controlId: string;
  titulo: string;
  detalle: string;
  /** Cuándo llega, texto ISO local. */
  cuando: string;
};

/** Datos que viajan en la notificación y vuelven al tocarla. */
export type DatosAvisoControl = {
  tipo: 'control';
  controlId: string;
  programadaPara: string;
};

const TITULOS: Record<TipoControl, { manana: string; pronto: string }> = {
  control: {
    manana: 'Mañana tienes un control',
    pronto: `Tu control es en ${HORAS_ANTES} horas`,
  },
  examen: {
    manana: 'Mañana tienes un examen',
    pronto: `Tu examen es en ${HORAS_ANTES} horas`,
  },
  muestra: {
    manana: 'Mañana tienes una toma de muestra',
    pronto: `Tu toma de muestra es en ${HORAS_ANTES} horas`,
  },
  receta: {
    manana: 'Mañana toca renovar tu receta',
    pronto: `En ${HORAS_ANTES} horas toca renovar tu receta`,
  },
};

/** Se lee con el teléfono bloqueado: nunca lleva preguntas ni notas. */
const detalleDe = ({ hora, especialista, lugar }: Control) =>
  [hora, especialista, lugar].filter(Boolean).join(' · ') ||
  'Toca para ver los detalles';

/**
 * Avisos por venir de cada control: a las 10:00 del día anterior y, si tiene
 * hora, 2 horas antes. Los que ya pasaron no se avisan.
 */
export function avisosDeControles(
  controles: Control[],
  ahora: Date,
): AvisoControl[] {
  const ahoraIso = aIsoLocal(ahora);
  const limite = aIsoLocal(
    new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate() + DIAS_DE_AVISOS + 1,
    ),
  );
  return controles
    .filter((control) => !control.deletedAt)
    .flatMap((control) => {
      const base = { controlId: control.id, detalle: detalleDe(control) };
      const titulos = TITULOS[control.tipo];
      const vispera = desdeIsoLocal(control.dia);
      vispera.setDate(vispera.getDate() - 1);
      const avisos: AvisoControl[] = [
        {
          ...base,
          titulo: titulos.manana,
          cuando: `${aIsoLocal(vispera).slice(0, 10)}T${HORA_DIA_ANTERIOR}:00`,
        },
      ];
      if (control.hora) {
        const antes = desdeIsoLocal(`${control.dia}T${control.hora}`);
        antes.setTime(antes.getTime() - HORAS_ANTES * 3_600_000);
        avisos.push({
          ...base,
          titulo: titulos.pronto,
          cuando: aIsoLocal(antes),
        });
      }
      return avisos;
    })
    .filter(({ cuando }) => cuando > ahoraIso && cuando < limite)
    .sort((a, b) => a.cuando.localeCompare(b.cuando))
    .slice(0, MAXIMO_AVISOS_CONTROLES);
}
