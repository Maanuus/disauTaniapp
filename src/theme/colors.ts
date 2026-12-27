/**
 * Paleta Menta pulida (docs/DISENO.md). Tema único claro.
 * El rosa (`alert`) es solo para el episodio y alertas reales.
 */
export const colors = {
  bg: '#EEF7F4',
  surface: '#FFFFFF',
  mint: '#D3F1EA',
  mintDeep: '#BFE8DE',
  /** Solo relleno (progreso): no llega a AA como texto. */
  mintStrong: '#2E8C7E',
  teal: '#247568',
  ink: '#16403F',
  inkSoft: '#4E6E6C',
  inkMuted: '#6B8C89',
  line: '#E1ECE9',
  alert: '#FFC2C7',
  /** Cara de la carita (decorativo, nunca texto). */
  alertSoft: '#FFE3E5',
  /** Mejillas de la carita y la pastilla (decorativo). */
  alertCheek: '#FF9AA5',
  alertInk: '#5B1A24',
  warning: '#FFF1DB',
  warningInk: '#8A4B00',
} as const;

export type ColorToken = keyof typeof colors;

type Pair = readonly [foreground: ColorToken, background: ColorToken];

/** Texto sobre fondo que de verdad aparece en la app: mínimo AA (4,5:1). */
export const textPairs: readonly Pair[] = [
  ['ink', 'bg'],
  ['ink', 'surface'],
  ['ink', 'mint'],
  ['ink', 'mintDeep'],
  ['inkSoft', 'bg'],
  ['inkSoft', 'surface'],
  ['inkSoft', 'mint'],
  ['teal', 'bg'],
  ['teal', 'surface'],
  ['alertInk', 'alert'],
  ['alertInk', 'bg'],
  ['warningInk', 'warning'],
  ['warningInk', 'surface'],
  ['surface', 'ink'],
  ['mint', 'ink'],
];

/** Íconos, rellenos y elementos no textuales: mínimo 3:1. */
export const nonTextPairs: readonly Pair[] = [
  ['teal', 'mint'],
  ['mintStrong', 'mint'],
  ['inkMuted', 'surface'],
  ['inkMuted', 'bg'],
  ['alertInk', 'alertSoft'],
  ['alertInk', 'alert'],
  ['alertInk', 'surface'],
  ['alertInk', 'mint'],
  ['teal', 'surface'],
];
