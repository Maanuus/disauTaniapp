import * as Crypto from 'expo-crypto';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

import { obtenerBase, prepararBase } from '@/db/cliente';
import { listarControles } from '@/features/controles/repositorio';
import { nuevaToma } from '@/features/pastillas/logica';
import {
  listarPastillas,
  listarTomasDesde,
  registrarToma,
} from '@/features/pastillas/repositorio';
import { aIsoLocal, desdeIsoLocal } from '@/utils/fechas';

import {
  avisosDeControles,
  type AvisoControl,
  type DatosAvisoControl,
} from './avisosControles';
import {
  DIAS_DE_AVISOS,
  horaInsistencia,
  insistenciasPendientes,
  MAXIMO_AVISOS,
  MINUTOS_POSPONER,
  proximosAvisos,
  siguientePosposicion,
  type AvisoToma,
  type DatosAviso,
} from './logica';

export const CANAL = 'medicacion';
export const CANAL_CONTROLES = 'controles';
export const CATEGORIA = 'pastilla';
export const ACCION_TOMADA = 'tomada';
export const ACCION_POSPONER = 'posponer';
export const TAREA_RESPUESTA = 'respuesta-pastilla';

const datosDe = (programada: Notifications.NotificationRequest) =>
  programada.content.data as Partial<DatosAviso>;

// shortcut: 6 = HIGH; el enum no se exporta en esta versión del SDK.
const IMPORTANCIA_ALTA = 6;
const VIBRACION = [0, 250, 250, 250];

/** Canal, acciones y tarea de fondo. Se llama una vez al abrir la app. */
export async function prepararAvisos() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Medicación',
      importance: IMPORTANCIA_ALTA,
      vibrationPattern: VIBRACION,
    });
    await Notifications.setNotificationChannelAsync(CANAL_CONTROLES, {
      name: 'Controles médicos',
      importance: IMPORTANCIA_ALTA,
      vibrationPattern: VIBRACION,
    });
  }
  await Notifications.setNotificationCategoryAsync(CATEGORIA, [
    {
      identifier: ACCION_TOMADA,
      buttonTitle: 'Tomada',
      options: { opensAppToForeground: false },
    },
    {
      identifier: ACCION_POSPONER,
      buttonTitle: `Posponer ${MINUTOS_POSPONER} min`,
      options: { opensAppToForeground: false },
    },
  ]);
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  await Notifications.registerTaskAsync(TAREA_RESPUESTA);
}

export async function tienePermiso() {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function pedirPermiso() {
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Explica antes del diálogo del sistema, solo si todavía no se decidió. */
export async function pedirPermisoConExplicacion() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'undetermined') return;
  await new Promise<void>((resolver) =>
    Alert.alert(
      'Avisos de pastillas y controles',
      'Para avisarte a la hora de cada toma y antes de tus controles necesito permiso para mostrar notificaciones.',
      [
        { text: 'Ahora no', style: 'cancel', onPress: () => resolver() },
        {
          text: 'Continuar',
          onPress: () => {
            pedirPermiso().finally(resolver);
          },
        },
      ],
    ),
  );
}

function contenidoAviso(
  aviso: AvisoToma,
): Notifications.NotificationContentInput {
  const datos: DatosAviso = {
    tipo: 'toma',
    pastillaId: aviso.pastillaId,
    programadaPara: aviso.programadaPara,
    veces: 0,
  };
  return {
    title: 'Hora de tu pastilla',
    body: `${aviso.nombre} · ${aviso.dosis}`,
    categoryIdentifier: CATEGORIA,
    data: datos,
  };
}

// Las reconstrucciones se encadenan para que dos llamadas seguidas no dupliquen avisos.
let enCurso: Promise<void> = Promise.resolve();

/**
 * Cancela los avisos de tomas y controles y vuelve a programar la ventana desde la base.
 * Los "posponer" no están en la base, así que se conservan.
 */
export function reconstruirRecordatorios(): Promise<void> {
  enCurso = enCurso.then(hacerReconstruccion, hacerReconstruccion);
  return enCurso;
}

async function hacerReconstruccion() {
  if (!(await tienePermiso())) return;
  await prepararBase();
  const ahora = new Date();
  const base = obtenerBase();
  const [pastillas, tomas, controles, programadas] = await Promise.all([
    listarPastillas(base),
    listarTomasDesde(base, aIsoLocal(ahora).slice(0, 10)),
    listarControles(base),
    Notifications.getAllScheduledNotificationsAsync(),
  ]);
  for (const programada of programadas) {
    if (datosDe(programada).tipo !== 'posponer') {
      await Notifications.cancelScheduledNotificationAsync(
        programada.identifier,
      );
    }
  }
  const ahoraIso = aIsoLocal(ahora);
  const deControles = avisosDeControles(controles, ahora);
  for (const aviso of deControles) {
    await programarFecha(
      contenidoControl(aviso),
      aviso.cuando,
      CANAL_CONTROLES,
    );
  }
  for (const aviso of proximosAvisos(
    pastillas,
    tomas,
    ahora,
    DIAS_DE_AVISOS,
    MAXIMO_AVISOS - deControles.length,
  )) {
    await programarFecha(contenidoAviso(aviso), aviso.programadaPara);
    const insistencia = horaInsistencia(aviso.programadaPara);
    if (insistencia > ahoraIso) {
      await programarFecha(contenidoInsistencia(aviso), insistencia);
    }
  }
  // Tomas vencidas hace poco: solo les queda la insistencia.
  for (const aviso of insistenciasPendientes(pastillas, tomas, ahora)) {
    await programarFecha(
      contenidoInsistencia(aviso),
      horaInsistencia(aviso.programadaPara),
    );
  }
}

async function programarFecha(
  content: Notifications.NotificationContentInput,
  iso: string,
  canal = CANAL,
) {
  await Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: desdeIsoLocal(iso),
      channelId: canal,
      delivery: 'alarmClock',
    },
  });
}

function contenidoControl(
  aviso: AvisoControl,
): Notifications.NotificationContentInput {
  const datos: DatosAvisoControl = {
    tipo: 'control',
    controlId: aviso.controlId,
    programadaPara: aviso.cuando,
  };
  return { title: aviso.titulo, body: aviso.detalle, data: datos };
}

function contenidoInsistencia(
  aviso: AvisoToma,
): Notifications.NotificationContentInput {
  const datos: DatosAviso = {
    tipo: 'insistencia',
    pastillaId: aviso.pastillaId,
    programadaPara: aviso.programadaPara,
    veces: 0,
  };
  return {
    title: 'Sigue pendiente tu pastilla',
    body: `${aviso.nombre} · ${aviso.dosis}`,
    categoryIdentifier: CATEGORIA,
    data: datos,
  };
}

/** Quita la insistencia de una toma (al responderla o posponerla). */
async function cancelarInsistencia(pastillaId: string, programadaPara: string) {
  const programadas = await Notifications.getAllScheduledNotificationsAsync();
  for (const programada of programadas) {
    const d = datosDe(programada);
    if (
      d.tipo === 'insistencia' &&
      d.pastillaId === pastillaId &&
      d.programadaPara === programadaPara
    ) {
      await Notifications.cancelScheduledNotificationAsync(
        programada.identifier,
      );
    }
  }
}

/** Responde a Tomada o Posponer, tenga la app abierta o no. */
export async function manejarRespuesta(
  respuesta: Notifications.NotificationResponse,
) {
  const datos = respuesta.notification.request.content.data as
    Partial<DatosAviso> | undefined;
  if (!datos?.pastillaId || !datos.programadaPara) return;
  const { pastillaId, programadaPara } = datos as DatosAviso;
  // Puede correr con la app cerrada: no hay puerta de arranque que abra la base.
  await prepararBase();

  if (respuesta.actionIdentifier === ACCION_TOMADA) {
    await cancelarInsistencia(pastillaId, programadaPara);
    await registrarToma(
      obtenerBase(),
      nuevaToma(
        pastillaId,
        programadaPara,
        'tomada',
        Crypto.randomUUID(),
        new Date(),
      ),
    );
    const programadas = await Notifications.getAllScheduledNotificationsAsync();
    for (const programada of programadas) {
      const d = datosDe(programada);
      if (
        d.tipo === 'posponer' &&
        d.pastillaId === pastillaId &&
        d.programadaPara === programadaPara
      ) {
        await Notifications.cancelScheduledNotificationAsync(
          programada.identifier,
        );
      }
    }
  } else if (respuesta.actionIdentifier === ACCION_POSPONER) {
    await cancelarInsistencia(pastillaId, programadaPara);
    const veces = siguientePosposicion(datos.veces ?? 0);
    if (veces === null) return;
    const datosNuevos: DatosAviso = {
      tipo: 'posponer',
      pastillaId,
      programadaPara,
      veces,
    };
    await Notifications.scheduleNotificationAsync({
      content: {
        title: respuesta.notification.request.content.title,
        body: respuesta.notification.request.content.body,
        categoryIdentifier: CATEGORIA,
        data: datosNuevos,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: MINUTOS_POSPONER * 60,
        channelId: CANAL,
      },
    });
  }
}

/** Aviso de prueba que llega en 5 segundos, para revisar el sonido y el canal. */
export async function enviarPruebaAviso() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Prueba de aviso',
      body: 'Así se ve tu recordatorio de pastilla.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CANAL,
    },
  });
}
