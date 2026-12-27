import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ListCard } from '@/components/ListCard';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import {
  leerDiagnostico,
  type Diagnostico,
} from '@/features/recordatorios/diagnostico';
import {
  enviarPruebaAviso,
  pedirPermiso,
  reconstruirRecordatorios,
} from '@/features/recordatorios/notificaciones';
import { aIsoLocal } from '@/utils/fechas';
import { colors, sizes, space } from '@/theme';

const AJUSTES_BATERIA = 'android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS';

/** "08/12 20:00" desde el texto ISO local `2026-12-08T20:00:00`. */
const etiquetaAviso = (iso: string) =>
  `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}`;

export default function Alertas() {
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const [mensaje, setMensaje] = useState('');

  const cargar = useCallback(() => {
    leerDiagnostico(aIsoLocal(new Date()))
      .then(setDiagnostico)
      .catch(() => setMensaje('No pude leer el estado de los avisos.'));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const accion = (tarea: () => Promise<unknown>, texto?: string) => {
    tarea()
      .catch(() => setMensaje('Algo falló. Intenta de nuevo.'))
      .finally(() => {
        if (texto) setMensaje(texto);
        cargar();
      });
  };

  return (
    <Screen>
      <Touch
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.back}
      >
        <ChevronLeft
          size={sizes.icon}
          strokeWidth={sizes.iconStroke}
          color={colors.teal}
        />
        <Text variant="value" color="teal">
          Volver
        </Text>
      </Touch>
      <Text variant="screenTitle">Revisar mis alertas</Text>
      <Text color="inkSoft">
        Si alguno de estos puntos falla, tus recordatorios pueden no llegar.
      </Text>

      {diagnostico && (
        <ListCard>
          <Fila
            titulo="Permiso de notificaciones"
            ok={diagnostico.permisoAvisos}
            detalle={
              diagnostico.permisoAvisos
                ? 'Concedido'
                : 'Falta: sin este permiso no suena nada'
            }
            boton={
              diagnostico.permisoAvisos
                ? undefined
                : {
                    label: 'Dar permiso',
                    onPress: () => accion(pedirPermiso),
                  }
            }
          />
          {Platform.OS === 'android' && (
            <>
              <Fila
                titulo="Alarmas exactas"
                ok={diagnostico.alarmasExactas}
                detalle={
                  diagnostico.alarmasExactas
                    ? 'Permitidas'
                    : 'Falta: los avisos pueden llegar tarde'
                }
                boton={
                  diagnostico.alarmasExactas
                    ? undefined
                    : {
                        label: 'Permitir alarmas',
                        onPress: () =>
                          accion(
                            Notifications.requestExactAlarmPermissionsAsync,
                          ),
                      }
                }
              />
              <Fila
                titulo="Batería"
                ok={null}
                detalle="Que la app no esté limitada por el ahorro de batería"
                boton={{
                  label: 'Abrir ajustes de batería',
                  onPress: () => Linking.sendIntent(AJUSTES_BATERIA),
                }}
              />
            </>
          )}
          <Fila
            titulo="Canal de medicación"
            ok={diagnostico.canalCreado}
            detalle={
              diagnostico.canalCreado
                ? 'Activo'
                : 'Falta: reinicia la app para crearlo'
            }
          />
          <Fila
            titulo="Canal de controles médicos"
            ok={diagnostico.canalControlesCreado}
            detalle={
              diagnostico.canalControlesCreado
                ? 'Activo'
                : 'Falta: reinicia la app para crearlo'
            }
          />
          <Fila
            titulo="Avisos programados"
            ok={diagnostico.programados > 0}
            detalle={
              diagnostico.proximoAviso
                ? `${diagnostico.programados} · próximo ${etiquetaAviso(diagnostico.proximoAviso)}`
                : 'Sin avisos próximos'
            }
          />
        </ListCard>
      )}

      <View style={styles.botones}>
        <Button
          label="Enviar aviso de prueba en 5 segundos"
          onPress={() => accion(enviarPruebaAviso, 'Llegará en 5 segundos.')}
        />
        <Button
          label="Reconstruir recordatorios"
          variant="link"
          onPress={() =>
            accion(reconstruirRecordatorios, 'Recordatorios reconstruidos.')
          }
        />
      </View>
      {mensaje !== '' && (
        <Text variant="label" color="inkSoft">
          {mensaje}
        </Text>
      )}
    </Screen>
  );
}

function Fila({
  titulo,
  ok,
  detalle,
  boton,
}: {
  titulo: string;
  ok: boolean | null;
  detalle: string;
  boton?: { label: string; onPress: () => void };
}) {
  const marca = ok === null ? '' : ok ? '✓ ' : '✗ ';
  return (
    <View style={styles.fila}>
      <View style={styles.texto}>
        <Text variant="value">
          {marca}
          {titulo}
        </Text>
        <Text variant="label" color={ok === false ? 'warningInk' : 'inkSoft'}>
          {detalle}
        </Text>
      </View>
      {boton && <Button label={boton.label} onPress={boton.onPress} />}
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: sizes.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  fila: {
    flex: 1,
    gap: space.sm,
  },
  texto: {
    gap: space.xs,
  },
  botones: {
    gap: space.sm,
  },
});
