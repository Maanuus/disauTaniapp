import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import {
  manejarRespuesta,
  prepararAvisos,
  reconstruirRecordatorios,
} from './notificaciones';
import { programarRenovacion } from './tareaSegundoPlano';

const avisarFallo = () => console.warn('No se pudieron actualizar los avisos');

/** Prepara los avisos y los rehace al abrir la app y al volver a primer plano. */
export function useRecordatorios() {
  useEffect(() => {
    prepararAvisos().then(reconstruirRecordatorios).catch(avisarFallo);
    programarRenovacion().catch(avisarFallo);
    const respuesta = Notifications.addNotificationResponseReceivedListener(
      (r) => manejarRespuesta(r).catch(avisarFallo),
    );
    const estado = AppState.addEventListener('change', (cambio) => {
      if (cambio === 'active') reconstruirRecordatorios().catch(avisarFallo);
    });
    return () => {
      respuesta.remove();
      estado.remove();
    };
  }, []);
}
