import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { DatosAvisoControl } from './avisosControles';

/**
 * Abre el control al tocar su aviso. Va dentro de la puerta de la base: si el
 * toque abrió la app, el control recién se puede leer con la base lista.
 */
export function AbrirDesdeAviso() {
  useEffect(() => {
    // En web no hay notificaciones y estas funciones fallan.
    if (Platform.OS === 'web') return;
    const abrir = (respuesta: Notifications.NotificationResponse) => {
      const datos = respuesta.notification.request.content.data as
        Partial<DatosAvisoControl> | undefined;
      if (datos?.tipo !== 'control' || !datos.controlId) return;
      // Sin esto, volver a montar la pantalla abriría el mismo control.
      Notifications.clearLastNotificationResponse();
      router.push({
        pathname: '/controles/[id]',
        params: { id: datos.controlId },
      });
    };
    const inicial = Notifications.getLastNotificationResponse();
    if (inicial) abrir(inicial);
    const escucha =
      Notifications.addNotificationResponseReceivedListener(abrir);
    return () => escucha.remove();
  }, []);
  return null;
}
