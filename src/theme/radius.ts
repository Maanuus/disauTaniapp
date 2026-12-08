export const radius = {
  episode: 32,
  card: 24,
  button: 18,
  /** Chips y pastillas (cápsula). */
  pill: 999,
} as const;

/**
 * Esquinas continuas (más suaves) en iOS; Android y web lo ignoran.
 * Va junto a cada radio que no sea cápsula.
 */
export const corner = { borderCurve: 'continuous' } as const;
