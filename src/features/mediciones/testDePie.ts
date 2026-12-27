import type { Medicion } from './esquema';
import { BORRADOR_VACIO, llevaPosicion, type Borrador } from './logica';

/** Minutos de pie en que toca medir. */
export const MINUTOS = [1, 3, 5] as const;

/**
 * acostada → lista (espera a que se pare) → dePie (minutos 1, 3 y 5) → resumen.
 * El reloj sale siempre de `paradaEn`: un atraso no corre los pasos siguientes.
 */
export type EstadoTest = {
  fase: 'acostada' | 'lista' | 'dePie' | 'resumen';
  /** Instante en que se paró, en ms. */
  paradaEn: number;
  ahora: number;
  /** Índice en MINUTOS. */
  paso: number;
  borrador: Borrador;
};

export const TEST_INICIAL: EstadoTest = {
  fase: 'acostada',
  paradaEn: 0,
  ahora: 0,
  paso: 0,
  borrador: BORRADOR_VACIO,
};

export function pararse(estado: EstadoTest, ahora: number): EstadoTest {
  return { ...estado, fase: 'dePie', paradaEn: ahora, ahora, paso: 0 };
}

/** Pasa al paso que sigue, después de guardar o saltar. */
export function siguiente(estado: EstadoTest): EstadoTest {
  const limpio = { ...estado, borrador: BORRADOR_VACIO };
  if (estado.fase === 'acostada') return { ...limpio, fase: 'lista' };
  if (estado.paso === MINUTOS.length - 1) return { ...limpio, fase: 'resumen' };
  return { ...limpio, paso: estado.paso + 1 };
}

/** Segundos que faltan para medir; 0 = ya toca. */
export function faltan({ paradaEn, ahora, paso }: EstadoTest): number {
  const toca = paradaEn + MINUTOS[paso] * 60_000;
  return Math.max(0, Math.ceil((toca - ahora) / 1000));
}

/**
 * Avanza el reloj. Si ya llegó el minuto siguiente y no escribió nada, el
 * anterior se da por saltado (por ejemplo, al volver a la app); si estaba
 * escribiendo, espera a que guarde.
 */
export function avanzarReloj(estado: EstadoTest, ahora: number): EstadoTest {
  let nuevo = { ...estado, ahora };
  while (
    nuevo.fase === 'dePie' &&
    !llevaPosicion(nuevo.borrador) &&
    nuevo.paso < MINUTOS.length - 1 &&
    faltan({ ...nuevo, paso: nuevo.paso + 1 }) === 0
  ) {
    nuevo = siguiente(nuevo);
  }
  return nuevo;
}

/** "1:05". */
export function formatearReloj(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Diferencia de pulso con la acostada: "+32 lpm"; `null` si falta alguno. */
export function cambioPulso(
  acostada: Medicion | undefined,
  dePie: Medicion,
): string | null {
  if (acostada?.pulso == null || dePie.pulso === null) return null;
  const diferencia = dePie.pulso - acostada.pulso;
  const signo = diferencia > 0 ? '+' : diferencia < 0 ? '−' : '';
  return `${signo}${Math.abs(diferencia)} lpm`;
}
