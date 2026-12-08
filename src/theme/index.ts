/**
 * Tema de la app (`@/theme`): única fuente de colores, espacios, radios y
 * tipografía. Ninguna pantalla ni componente escribe estos valores a mano.
 */
export { colors, nonTextPairs, textPairs } from './colors';
export type { ColorToken } from './colors';
export { layout, sizes, space } from './spacing';
export { corner, radius } from './radius';
export { font, fontFamily, tabLabel, type } from './typography';
export type { TypeVariant } from './typography';
export { useAppFonts } from './fonts';
