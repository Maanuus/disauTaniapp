# MEMORY.md

Estado y decisiones entre sesiones. Máximo ~40 líneas: lo que deja de
servir se borra. Nunca datos personales ni claves.

## Estado

- Repo recién creado: solo documentación. Siguiente: B0.1 (proyecto Expo).
- Antes de B0.1, el usuario revisa qué skills usar.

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

## Trampas conocidas (heredadas de la v1)

- `react-native-gifted-charts` cierra la app si falta `expo-linear-gradient`.
- Windows no distingue mayúsculas: nunca `Screen.tsx` y `screen.tsx` a la vez.
- SQLCipher y módulos nativos no funcionan en Expo Go: usar development build.
- Maestro no funcionó en este equipo: e2e queda para después.
- `#2E8C7E` (`mintStrong`) no llega a AA como texto: solo rellenos.
