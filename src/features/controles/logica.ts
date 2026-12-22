import { aIsoLocal, desdeIsoLocal, DIAS, formatearFecha } from '@/utils/fechas';

import type { Control, TipoControl } from './esquema';

export const NOMBRE_TIPO: Record<TipoControl, string> = {
  control: 'Control',
  examen: 'Examen',
  muestra: 'Toma de muestra',
  receta: 'Renovar receta',
};

/** Lo que se ve en el formulario; solo falta el día para poder guardar. */
export type Borrador = Pick<Control, 'tipo' | 'hora'> & {
  dia: string | null;
  especialista: string;
  lugar: string;
  preguntas: string;
  notas: string;
};

export const BORRADOR_VACIO: Borrador = {
  tipo: 'control',
  dia: null,
  hora: null,
  especialista: '',
  lugar: '',
  preguntas: '',
  notas: '',
};

export function deControl(control: Control): Borrador {
  return {
    tipo: control.tipo,
    dia: control.dia,
    hora: control.hora,
    especialista: control.especialista ?? '',
    lugar: control.lugar ?? '',
    preguntas: control.preguntas ?? '',
    notas: control.notas ?? '',
  };
}

/** Columnas a guardar: lo vacío queda `null`. */
export function aCambios(borrador: Borrador & { dia: string }, ahora: Date) {
  const texto = (valor: string) => valor.trim() || null;
  return {
    tipo: borrador.tipo,
    dia: borrador.dia,
    hora: borrador.hora,
    especialista: texto(borrador.especialista),
    lugar: texto(borrador.lugar),
    preguntas: texto(borrador.preguntas),
    notas: texto(borrador.notas),
    updatedAt: aIsoLocal(ahora),
  };
}

export function nuevoControl(
  id: string,
  borrador: Borrador & { dia: string },
  ahora: Date,
): Control {
  return {
    id,
    ...aCambios(borrador, ahora),
    createdAt: aIsoLocal(ahora),
    deletedAt: null,
  };
}

/**
 * Próximos (el más cercano primero) y pasados (el más reciente primero). El de
 * hoy sigue en próximos todo el día, aunque su hora ya haya pasado.
 */
export function separar(lista: Control[], ahora: Date) {
  const hoy = aIsoLocal(ahora).slice(0, 10);
  const momento = (c: Control) => `${c.dia}T${c.hora ?? ''}`;
  const ordenados = [...lista].sort((a, b) =>
    momento(a).localeCompare(momento(b)),
  );
  return {
    proximos: ordenados.filter((c) => c.dia >= hoy),
    pasados: ordenados.filter((c) => c.dia < hoy).reverse(),
  };
}

/** "Control · Dra. Rojas". */
export function tituloControl({ tipo, especialista }: Control): string {
  return [NOMBRE_TIPO[tipo], especialista].filter(Boolean).join(' · ');
}

/** "Mañana · 10:30 · Hospital" o "Martes 12/01/2027". */
export function detalleControl(control: Control, ahora: Date): string {
  const dia = (sumar: number) =>
    aIsoLocal(
      new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + sumar),
    ).slice(0, 10);
  const cuando =
    control.dia === dia(0)
      ? 'Hoy'
      : control.dia === dia(1)
        ? 'Mañana'
        : `${DIAS[desdeIsoLocal(control.dia).getDay()]} ${formatearFecha(control.dia)}`;
  return [cuando, control.hora, control.lugar].filter(Boolean).join(' · ');
}
