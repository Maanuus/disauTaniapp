# MEMORY.md

Estado y decisiones entre sesiones. Máximo ~40 líneas: lo que deja de
servir se borra. Nunca datos personales ni claves.

## Estado

- B0.1–B0.7 y E1.1–E1.3 ✅ (en main). P2.1 en `story/P2.1-pastillas`, sin
  commit, falta probarla en emulador. Hace falta build nuevo
  (`npm run android`): Nunito, `react-native-svg`, `expo-sqlite`, `expo-crypto`
  y `@react-native-community/datetimepicker`.
- **P2.3–P2.4** ✅ (PR #17, en main). Nativo: `expo-notifications` y
  `expo-task-manager`. Plugin `expo-notifications` en `app.json`.
- **P2.5** en `story/P2.5-alertas-confiables`, sin commit, sin probar en
  teléfono. Build nuevo: permiso `SCHEDULE_EXACT_ALARM` en `app.json`.
- **Posponer no se guarda en la base**: es una notificación programada con
  `data.tipo = 'posponer'`; `reconstruirRecordatorios` la conserva. Límite de 3.
- **Batería (P2.5):** `expo-battery` NO sirve para saber si la app está
  excluida de la optimización (solo da el ahorro de energía del sistema).
  Se muestran los pasos y un botón a `android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS`
  (`Linking.sendIntent`, sin dependencia). No se detecta el estado.
- **Copia (S6.1b):** cifrado en JS (`@noble/ciphers`, `@noble/hashes`:
  AES-GCM + PBKDF2 con 310 000 iteraciones, lento a propósito). `expo-file-system`,
  `expo-sharing` y `expo-document-picker` para el archivo. Son 4 dependencias
  en una historia (acordado). Jest necesita `@noble` en `transformIgnorePatterns`.
  Restaurar **no borra**: inserta lo que falta y actualiza solo si la copia es
  más nueva (`updatedAt`). Lo que ya hay y es posterior se conserva.
- **Datetimepicker** (E1.3): selector nativo para corregir fecha y hora del
  episodio. Solo Android (`selectorFecha.android.ts`); iOS queda en stub.
- **Renovación de avisos (P2.6):** ventana de 14 días; la tarea
  `renovar-avisos` (`expo-background-task`, cada 6 h mínimo) la rehace con la app
  cerrada. Dependencia nueva: build nuevo. Tras cambiar `app.json`, correr
  `npx expo prebuild --clean` (el `android/` viejo no tenía alarmas exactas ni
  SQLCipher). `allowBackup: false`: no sale nada a Google Drive.
- **Trampa R8 (release):** con minificación activa, WorkManager queda sin
  constructor (`WorkDatabase_Impl.<init>`) y la app se cierra al abrir. Se
  desactiva con `plugins/sinOfuscadoRelease.js`. Subir cuando haya reglas keep.
- **Electrolitos (R3.5):** solo registro de hora, sin avisos. Tipo fijo
  (cápsula o bebida) más nombre libre opcional. Va en Hoy, debajo de "Ver mis episodios".

- **Stock (P2.7):** no se descuenta; se guarda el conteo (`stock`, `stockDesde`) y
  lo que queda = conteo − tomas "Tomada" × `porToma`. Aviso solo en Hoy cuando no
  cubre 7 días más. Sin notificación ni umbral configurable.

- **Adherencia (P2.8):** semana y mes calendario en Reportes. Los horarios
  anteriores van en `horariosPastilla`, que solo se llena al cambiar un horario
  (sin filas = vale el actual). Lo respondido siempre cuenta.

- **Agua (R3.1):** solo el total del día, sin meta ni barra (la app no sugiere
  cuánto beber). Una fila por toque en la tabla `agua`; va en Hoy antes de Electrolitos.

- **Síntomas (R3.2):** varias anotaciones al día, cada una con su hora, en
  pantalla propia. Se guarda en cada toque. 0 = no tuvo, `null` = no lo anotó
  (no contarlo como "sin síntoma" en reportes). Sin nada marcado queda borrada.

- **Mediciones (R3.3):** una fila por toma, con todos los valores opcionales.
  Los avisos solo detectan números mal escritos, no son rangos médicos, y no
  impiden guardar.

- **Test de pie (R3.4):** cada toma es una fila de `mediciones` con `minutoDePie`
  y `testId`; se guarda al anotarla. El reloj sale de la hora en que se paró.
  Sin notificaciones: pantalla encendida (`expo-keep-awake`, ya incluido en
  Expo, sin build nuevo) y vibración. Ojo si se agregan avisos:
  `reconstruirRecordatorios` cancela todo lo que no sea `posponer`.

- **Controles (C4.1):** `dia` y `hora` en columnas aparte porque la hora es
  opcional; sin hora, en C4.3 solo cabe el aviso de 1 día antes. Pasan a
  "Pasados" solos al día siguiente, sin marcar si asistió.

- **Calendario (C4.2):** el mes marca controles (punto lleno) y episodios (hueco;
  desmayo y casi desmayo iguales). En Hoy, el próximo control solo con 7 días o
  menos; si pasó su hora, cede el lugar al siguiente.

- **Avisos de controles (C4.3):** 10:00 del día anterior y 2 horas antes (sin hora,
  solo el primero), canal `controles`. Se rehacen en `reconstruirRecordatorios`;
  restan cupo a las pastillas (tope 20 de 60). El toque lo atiende
  `AbrirDesdeAviso`, dentro de la puerta de la base para que la app cerrada
  alcance a abrirla.

- **Resumen (I5.1):** solo números, sin interpretarlos. "3 meses" son 90 días;
  "Desde mi último control" incluye el día del control (tipo `control`, anterior a
  hoy). Partes del día: 00, 06, 12 y 20 h. Cada detalle se cuenta sobre los
  episodios que lo respondieron.

## Decisiones (y por qué)

- **v2 desde cero**, repo aparte y sin migrar datos (no había reales). La v1
  creció sin orden; aquí se construye historia por historia.
- **Solo Android por ahora**, sin cerrar iOS: lo de Android va aislado y los
  recordatorios respetan el límite de 64 avisos pendientes de iOS.
- **Stack:** Expo + TS estricto + Expo Router + expo-sqlite/Drizzle, sin
  librería de estado. Ya se conoce y permite ver pantallas en web.
- **Pruebas:** web `/dev` (diseño), emulador (datos, avisos), teléfono.
- **Cifrado (SQLCipher) antes del MVP**, para no migrar datos reales.
- **`expo-dev-client`:** build propio en vez de Expo Go (SQLCipher y avisos
  necesitan código nativo). Builds locales, sin EAS: nada sale del PC.
- **Skills de Expo: 7 copiadas** desde `expo/skills` (commit `7305212`), no el
  plugin (MCP remoto y telemetría). Rebajarlas al cambiar de SDK.
  `DISENO.md` manda sobre sus ejemplos iOS.
- **Fechas en hora local**, en pantalla `dd/mm/aaaa`; lógica en funciones puras.
- **Nunito** (`@expo-google-fonts/nunito`) incrustada con el plugin de
  expo-font (sin espera al abrir); en web, `useFonts` (`fonts.web.ts`).
  Se usa como familia `Nunito` + `fontWeight`, igual en las 3 plataformas.
- **`react-native-svg`** para carita y pastilla (curvas limpias, igual que
  la v1). Pastilla en menta/blanca: el rosa queda solo para episodio.
- **`lucide-react-native`** para los íconos (solo JS sobre `react-native-svg`,
  sin build nuevo). Pestañas: `Tabs` de Expo Router con `screenOptions`
  (píldora menta en el ícono activo), sin barra a medida.
- **Drizzle + `expo-sqlite`** (B0.7): esquema tipado y migraciones generadas con
  `npx drizzle-kit generate` (se importan como .sql vía babel `inline-import`).
  Test con `node:sqlite` (Node 24) en vez de expo-sqlite, que no corre en Jest;
  por eso `tsconfig` incluye el tipo `node`. Fechas como texto ISO local.
- **Arquitectura por módulos** (`src/features/<módulo>/`): `esquema.ts` (tabla),
  `logica.ts` (puro, con test al lado), `repositorio.ts` (consultas),
  `use*.ts` (hook) y la UI del módulo. `src/components` solo UI genérica;
  `src/app` solo conecta. drizzle-kit lee `src/features/*/esquema.ts`.
- **Todo en español**, incluidos nombres de código, archivos, tablas y columnas
  (camelCase: `episodios.ocurridoEn`); los de auditoría por convención quedan en
  inglés: `createdAt`, `updatedAt`, `deletedAt`. Lo anterior a E1.1 (componentes, tema,
  `utils/toast.ts`) sigue con nombres en inglés hasta que se renombre.
- **`expo-crypto`** (E1.1) para `randomUUID` (nativa, mismo build pendiente).
  "Deshacer" borra la fila de verdad; el resto sigue con borrado suave.
- **Botón de episodio con ilustración** (no carita): imagen
  `assets/images/persona-recostada.webp` como fondo de la tarjeta (se probó
  un calco en SVG y se veía peor). Es una imagen, así que un modo oscuro
  pedirá otra versión. Se retiró `Carita.tsx`.
- **ID de la app:** `com.maanuus.disautaniapp`. No cambiar tras instalarla.

## Trampas conocidas

- **Web sin memoria:** `expo start --web` se cayó 3 veces con el heap de Node
  lleno (causa sin revisar). Para ver una pantalla:
  `npx expo export --platform web` y `npx expo serve dist`.
- **Cifrado (S6.1a):** `useSQLCipher` exige build nuevo. Activarlo no cifra una
  base existente: sin clave guardada se borra `disautonomia.db` (sin datos
  reales). La clave va en `expo-secure-store`; se abre en `prepararBase()`,
  que la puerta de arranque y las notificaciones (app cerrada) llaman.

- **Avisos sin permiso:** sin `POST_NOTIFICATIONS` no se programa nada y no hay
  error visible. Revisar con `adb shell dumpsys package com.maanuus.disautaniapp`.
  En el emulador: `adb shell pm grant com.maanuus.disautaniapp android.permission.POST_NOTIFICATIONS`.
- **Teclado en Android:** con edge-to-edge la ventana no se achica y el teclado
  tapa los campos. Lo resuelve `Screen` (KeyboardAvoidingView); una pantalla
  que no lo use tiene que resolverlo aparte.
- **Pantalla encendida:** en desarrollo Expo ya la mantiene encendida;
  `useKeepAwake` solo se puede probar en un build normal.
- **Canal Android:** `sound: 'default'` en el canal rompe (expo lo toma como
  sonido personalizado). El sonido del canal sale del sistema.

- TS 6: tipos globales van en `types` de `tsconfig.json` (hoy `jest`).
- **Entorno Android:** SDK `D:\Android\Sdk`, AVD `D:\Android\Avd`, JDK 17 en
  `JAVA_HOME` (no el JBR 25 de Studio). Variables nuevas: abrir otra terminal.
- **Rutas largas:** ninja de CMake 3.22.1 falla ("longer than 260"). Arreglo:
  CMake 3.31.6 + `android.cmakeVersion=3.31.6` en el `gradle.properties` de
  Gradle home. Mover el proyecto o `subst` no sirve.
- `sdkmanager` delega en "Android CLI", que manda métricas: `--no-metrics`.
- `npm run android`: abrir antes el emulador; la app necesita `npm start`.
- v1: `gifted-charts` exige `expo-linear-gradient`; Windows no distingue
  mayúsculas en archivos; Maestro no funcionó; `mintStrong` (`#2E8C7E`) no
  llega a AA como texto, solo rellenos.
