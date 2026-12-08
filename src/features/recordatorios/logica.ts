import type { Pastilla, Toma } from '@/features/pastillas/esquema';
import { aIsoLocal } from '@/utils/fechas';

/** Días hacia adelante que se programan (la ventana se rehace al abrir la app). */
export const DIAS_DE_AVISOS = 2;
/** Límite de avisos pendientes: iOS admite unos 64. */
export const MAXIMO_AVISOS = 60;
export const MINUTOS_POSPONER = 10;
export const MAXIMO_POSPOSICIONES = 3;

export type AvisoToma = {
  pastillaId: string;
  nombre: string;
  dosis: string;
  programadaPara: string;
};

/** Datos que viajan en la notificación y vuelven al tocar una acción. */
export type DatosAviso = {
  tipo: 'toma' | 'posponer';
  pastillaId: string;
  programadaPara: string;
  /** Cuántas veces se pospuso (0 en el aviso original). */
  veces: number;
};

/**
 * Tomas sin responder desde `ahora`, de la más cercana a la más lejana.
 * Las horas ya pasadas y las ya respondidas no se avisan.
 */
export function proximosAvisos(
  pastillas: Pastilla[],
  tomas: Toma[],
  ahora: Date,
  dias = DIAS_DE_AVISOS,
  maximo = MAXIMO_AVISOS,
): AvisoToma[] {
  const ahoraIso = aIsoLocal(ahora);
  const respondidas = new Set(
    tomas.map((t) => `${t.pastillaId}|${t.programadaPara}`),
  );
  const avisos: AvisoToma[] = [];
  for (let desfase = 0; desfase <= dias; desfase++) {
    const dia = aIsoLocal(
      new Date(
        ahora.getFullYear(),
        ahora.getMonth(),
        ahora.getDate() + desfase,
      ),
    ).slice(0, 10);
    for (const pastilla of pastillas) {
      if (pastilla.deletedAt) continue;
      for (const hora of JSON.parse(pastilla.horarios) as string[]) {
        const programadaPara = `${dia}T${hora}:00`;
        if (
          programadaPara < ahoraIso ||
          respondidas.has(`${pastilla.id}|${programadaPara}`)
        ) {
          continue;
        }
        avisos.push({
          pastillaId: pastilla.id,
          nombre: pastilla.nombre,
          dosis: `${String(pastilla.dosis).replace('.', ',')} ${pastilla.unidad}`,
          programadaPara,
        });
      }
    }
  }
  return avisos
    .sort((a, b) => a.programadaPara.localeCompare(b.programadaPara))
    .slice(0, maximo);
}

/** Número de la siguiente posposición, o `null` si ya se llegó al máximo. */
export function siguientePosposicion(vecesActual: number): number | null {
  const siguiente = vecesActual + 1;
  return siguiente > MAXIMO_POSPOSICIONES ? null : siguiente;
}
