/**
 * Contraste WCAG 2.1 entre dos colores `#RRGGBB`.
 * Devuelve la razón entre 1 (igual) y 21 (negro sobre blanco).
 */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Mínimos WCAG AA: texto normal y elementos no textuales (íconos, rellenos). */
export const AA_TEXT = 4.5;
export const AA_NON_TEXT = 3;

function relativeLuminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) {
    throw new Error(`Color inválido: ${hex}`);
  }
  const value = match[1];
  const [r, g, b] = [0, 2, 4].map((i) =>
    toLinear(Number.parseInt(value.slice(i, i + 2), 16) / 255),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function toLinear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}
