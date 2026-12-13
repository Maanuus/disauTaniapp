import type { Pastilla, Toma } from '@/features/pastillas/esquema';
import { tocaElDia } from '@/features/pastillas/logica';
import { aIsoLocal } from '@/utils/fechas';

/** Días hacia adelante que se programan (la ventana se rehace al abrir la app). */
export const DIAS_DE_AVISOS = 14;
/** Límite de avisos pendientes: iOS admite unos 64. */
export const MAXIMO_AVISOS = 60;
export const MINUTOS_POSPONER = 10;
/** Si no responde el aviso, se repite una vez a estos minutos. */
export const MINUTOS_INSISTIR = 15;
export const MAXIMO_POSPOSICIONES = 3;

export type AvisoToma = {
  pastillaId: string;
  nombre: string;
  dosis: string;
  programadaPara: string;
};

/** Datos que viajan en la notificación y vuelven al tocar una acción. */
export type DatosAviso = {
  tipo: 'toma' | 'posponer' | 'insistencia';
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
      if (!tocaElDia(pastilla, dia)) continue;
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

/**
 * Tomas de hoy ya vencidas, sin responder, cuya insistencia aún no llega.
 * Sirve para no perder la insistencia al reconstruir los avisos a mitad de camino.
 */
export function insistenciasPendientes(
  pastillas: Pastilla[],
  tomas: Toma[],
  ahora: Date,
): AvisoToma[] {
  const ahoraIso = aIsoLocal(ahora);
  const dia = ahoraIso.slice(0, 10);
  const respondidas = new Set(
    tomas.map((t) => `${t.pastillaId}|${t.programadaPara}`),
  );
  const avisos: AvisoToma[] = [];
  for (const pastilla of pastillas) {
    if (pastilla.deletedAt || !tocaElDia(pastilla, dia)) continue;
    for (const hora of JSON.parse(pastilla.horarios) as string[]) {
      const programadaPara = `${dia}T${hora}:00`;
      if (
        programadaPara > ahoraIso ||
        horaInsistencia(programadaPara) <= ahoraIso ||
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
  return avisos;
}

/** Hora de la insistencia para una toma: `programadaPara` + MINUTOS_INSISTIR. */
export function horaInsistencia(programadaPara: string): string {
  const instante = new Date(programadaPara);
  instante.setMinutes(instante.getMinutes() + MINUTOS_INSISTIR);
  return aIsoLocal(instante);
}

/** Número de la siguiente posposición, o `null` si ya se llegó al máximo. */
export function siguientePosposicion(vecesActual: number): number | null {
  const siguiente = vecesActual + 1;
  return siguiente > MAXIMO_POSPOSICIONES ? null : siguiente;
}
