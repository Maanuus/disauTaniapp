import * as Notifications from 'expo-notifications';

import { CANAL } from './notificaciones';

export type Diagnostico = {
  permisoAvisos: boolean;
  alarmasExactas: boolean;
  canalCreado: boolean;
  programados: number;
  proximaToma: string | null;
};

/** Próxima toma desde `ahoraIso` (texto ISO local: el orden alfabético es el cronológico). */
export function proximaToma(
  programadas: string[],
  ahoraIso: string,
): string | null {
  const futuras = programadas.filter((iso) => iso >= ahoraIso).sort();
  return futuras[0] ?? null;
}

/** Estado de los avisos, para la pantalla "Revisar mis alertas". */
export async function leerDiagnostico(ahoraIso: string): Promise<Diagnostico> {
  const [permiso, exacta, canal, programadas] = await Promise.all([
    Notifications.getPermissionsAsync(),
    Notifications.getExactAlarmPermissionsAsync(),
    Notifications.getNotificationChannelAsync(CANAL),
    Notifications.getAllScheduledNotificationsAsync(),
  ]);
  const tomas = programadas
    .map((p) => p.content.data as { tipo?: string; programadaPara?: string })
    .filter((d) => d.tipo === 'toma' && d.programadaPara)
    .map((d) => d.programadaPara as string);
  return {
    permisoAvisos: permiso.granted,
    alarmasExactas: exacta.granted,
    canalCreado: canal !== null,
    programados: programadas.length,
    proximaToma: proximaToma(tomas, ahoraIso),
  };
}

/** Si falta un permiso que impide avisar (en Android, también las alarmas exactas). */
export function hayFallaCritica(d: Diagnostico, esAndroid: boolean): boolean {
  return !d.permisoAvisos || (esAndroid && !d.alarmasExactas);
}
