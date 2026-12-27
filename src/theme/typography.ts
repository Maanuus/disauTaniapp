import type { TextStyle } from 'react-native';

import { colors } from './colors';

/**
 * Nunito, una familia con cuatro pesos. Android la registra como familia
 * "Nunito" (plugin de expo-font en app.json), iOS la lee del archivo y web la
 * carga con `useAppFonts`; en los tres se elige el peso con `fontWeight`.
 */
export const fontFamily = 'Nunito';

export const font = {
  regular: { fontFamily, fontWeight: '400' },
  semibold: { fontFamily, fontWeight: '600' },
  bold: { fontFamily, fontWeight: '700' },
  extrabold: { fontFamily, fontWeight: '800' },
} as const satisfies Record<string, TextStyle>;

/**
 * Estilos de texto por rol (docs/DISENO.md). Las pantallas usan estos, nunca
 * `fontSize` sueltos. Alto de línea ≈ 1,2–1,4× para que el texto respire
 * también con la fuente del sistema agrandada.
 */
export const type = {
  screenTitle: {
    ...font.extrabold,
    fontSize: 34,
    lineHeight: 41,
    color: colors.ink,
  },
  episode: {
    ...font.extrabold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.alertInk,
  },
  timer: {
    ...font.extrabold,
    fontSize: 64,
    lineHeight: 77,
    color: colors.ink,
    // Los números no saltan de ancho al correr el reloj.
    fontVariant: ['tabular-nums'],
  },
  section: { ...font.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  value: { ...font.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
  body: { ...font.regular, fontSize: 16, lineHeight: 22, color: colors.ink },
  label: {
    ...font.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.inkSoft,
  },
} as const satisfies Record<string, TextStyle>;

/** Etiqueta de pestaña. Sin color: lo pone la pestaña (activa o no). */
export const tabLabel = {
  ...font.semibold,
  fontSize: 14,
  lineHeight: 20,
} as const satisfies TextStyle;

export type TypeVariant = keyof typeof type;
