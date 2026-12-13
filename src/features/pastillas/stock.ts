import type { Pastilla, Toma } from './esquema';
import { aDia, tocaElDia } from './logica';

/** Se avisa cuando lo que queda no cubre esta cantidad de días después de hoy. */
export const DIAS_DE_AVISO = 7;

export type AlertaStock = {
  pastillaId: string;
  nombre: string;
  quedan: number;
  /** Último día que alcanza completo ("AAAA-MM-DD"), o null si no cubre hoy. */
  hasta: string | null;
};

/** Lo que queda: lo contado menos las tomas marcadas "Tomada" desde el conteo. */
export function restante(pastilla: Pastilla, tomas: Toma[]): number | null {
  const { stock, porToma, stockDesde } = pastilla;
  if (stock === null || porToma === null || stockDesde === null) return null;
  const tomadas = tomas.filter(
    (t) =>
      t.pastillaId === pastilla.id &&
      t.estado === 'tomada' &&
      t.registradaEn >= stockDesde,
  ).length;
  return Math.max(0, stock - tomadas * porToma);
}

/** Pastillas que se acaban pronto, mirando hacia adelante las tomas que vienen. */
export function alertasStock(
  pastillas: Pastilla[],
  tomas: Toma[],
  ahora: Date,
): AlertaStock[] {
  const hoy = aDia(ahora);
  const respondidas = new Set(
    tomas.map((t) => `${t.pastillaId}|${t.programadaPara}`),
  );
  const alertas: AlertaStock[] = [];
  for (const pastilla of pastillas) {
    const quedan = restante(pastilla, tomas);
    if (quedan === null || pastilla.porToma === null) continue;
    const horas = JSON.parse(pastilla.horarios) as string[];
    let resto = quedan;
    let anterior: string | null = null;
    for (let i = 0; i <= DIAS_DE_AVISO; i++) {
      const dia = aDia(
        new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i),
      );
      if (tocaElDia(pastilla, dia)) {
        // De hoy solo cuentan las tomas sin responder.
        const tomasDia = horas.filter(
          (h) =>
            dia !== hoy || !respondidas.has(`${pastilla.id}|${dia}T${h}:00`),
        ).length;
        resto -= tomasDia * pastilla.porToma;
      }
      if (resto < 0) {
        alertas.push({
          pastillaId: pastilla.id,
          nombre: pastilla.nombre,
          quedan,
          hasta: anterior,
        });
        break;
      }
      anterior = dia;
    }
  }
  return alertas;
}

/** Desde cuándo hay que leer tomas para calcular el stock, o null si nadie lo lleva. */
export function inicioConteo(pastillas: Pastilla[]): string | null {
  const fechas = pastillas.flatMap((p) => (p.stockDesde ? [p.stockDesde] : []));
  return fechas.sort()[0] ?? null;
}
