# MEMORY.md

Estado y decisiones entre sesiones. Máximo ~40 líneas: lo que deja de
servir se borra. Nunca datos personales ni claves.

## Estado

- B0.1 ✅: Expo SDK 58 (plantilla default sin ejemplos), `npm run check`.
  Siguiente: B0.2 (entorno Android).

## Decisiones (y por qué)

- **v2 desde cero, repo aparte.** La v1 creció sin orden; aquí se construye
  historia por historia para entender cada parte. La v1 queda de referencia.
- **Sin migrar datos de la v1**: no había datos reales.
- **Solo Android por ahora**, sin cerrar la puerta a iOS: lo de Android va
  aislado y los recordatorios respetan el límite de 64 avisos pendientes de iOS.
- **Stack:** Expo + TypeScript estricto + Expo Router + expo-sqlite/Drizzle,
  sin librería de estado al inicio. Es el que ya se conoce y permite ver
  pantallas en web.
- **Diseño:** Menta pulida (`docs/DISENO.md`), con la carita y la pastilla de
  la v1.
- **Pruebas en tres niveles:** web `/dev` (diseño), emulador Android (datos,
  notificaciones), teléfono con development build (validación final).
- **Cifrado (SQLCipher) antes del MVP**, para no migrar datos reales después.
- **Skills de Expo: solo 7, copiadas** en `.claude/skills/` desde `expo/skills`
  (commit `7305212`), no el plugin. El plugin trae un MCP remoto
  (`mcp.expo.dev`) y skills de EAS/telemetría que chocan con la privacidad.
  No se actualizan solas: volver a bajarlas al cambiar de SDK. `DISENO.md`
  manda sobre sus ejemplos con estilo iOS; decir que no a `agents:setup`.

- **Fechas en hora local del dispositivo**, mostradas como día/mes/año
  (`dd/mm/aaaa`, ej. 08/12/2026). Nunca UTC en pantalla; la lógica de fechas va en funciones
  puras con test.

## Trampas conocidas

- TS 6 no carga tipos globales solo: `types: ["jest"]` en `tsconfig.json`.
  Si falta un tipo global (p. ej. `node`), agregarlo ahí.
- Prettier ignora `*.md` a propósito: los docs se escriben a mano.

Heredadas de la v1:

- `react-native-gifted-charts` cierra la app si falta `expo-linear-gradient`.
- Windows no distingue mayúsculas: nunca `Screen.tsx` y `screen.tsx` a la vez.
- SQLCipher y módulos nativos no funcionan en Expo Go: usar development build.
- Maestro no funcionó en este equipo: e2e queda para después.
- `#2E8C7E` (`mintStrong`) no llega a AA como texto: solo rellenos.
