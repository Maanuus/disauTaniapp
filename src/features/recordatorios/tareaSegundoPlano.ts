import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import { manejarRespuesta, TAREA_RESPUESTA } from './notificaciones';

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
