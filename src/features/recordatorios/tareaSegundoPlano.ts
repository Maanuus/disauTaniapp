import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import {
  manejarRespuesta,
  reconstruirRecordatorios,
  TAREA_RESPUESTA,
} from './notificaciones';

export const TAREA_RENOVACION = 'renovar-avisos';
// Mínimo 15 min en Android; el sistema decide la hora exacta.
const MINUTOS_RENOVACION = 360;

// Se define al cargar el módulo (no en un componente): en un arranque en segundo plano no hay pantallas montadas.
TaskManager.defineTask<Notifications.NotificationTaskPayload>(
  TAREA_RESPUESTA,
  async ({ data, error }) => {
    if (!error && data && 'actionIdentifier' in data) {
      await manejarRespuesta(data);
    }
    return Notifications.BackgroundNotificationTaskResult.NoData;
  },
);

// Renueva la ventana de avisos aunque la app esté cerrada.
TaskManager.defineTask(TAREA_RENOVACION, async () => {
  try {
    await reconstruirRecordatorios();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

/** Registra la renovación una sola vez; el sistema la guarda entre reinicios. */
export async function programarRenovacion() {
  if (await TaskManager.isTaskRegisteredAsync(TAREA_RENOVACION)) return;
  await BackgroundTask.registerTaskAsync(TAREA_RENOVACION, {
    minimumInterval: MINUTOS_RENOVACION,
  });
}
