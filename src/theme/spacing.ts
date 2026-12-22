/** Escala de espacios, de 4 en 4. Nombres por tamaño, no por uso. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Usos fijos de la guía, tomados de la escala. */
export const layout = {
  /** Padding de pantalla. */
  screenPadding: space.xl,
  /** Separación entre bloques. */
  blockGap: space.md,
  /** Espacio antes de un título de sección. */
  sectionGap: space.xl,
} as const;

/** Medidas de controles e íconos. */
export const sizes = {
  /** Zona táctil mínima (ancho y alto). */
  touchMin: 48,
  /** Alto de una fila de lista en tarjeta. */
  row: 72,
  /** Campo para un número de hasta 4 caracteres y la columna de su unidad. */
  numberField: 72,
  unit: 48,
  /** Alto mínimo del botón de episodio. */
  episodeButton: 210,
  /** Alto de la barra de progreso. */
  progress: 10,
  /** Alto de la barra de pestañas, sin el margen inferior seguro. */
  tabBar: 72,
  /** Píldora que marca la pestaña activa. */
  tabPillWidth: 64,
  tabPillHeight: 32,
  icon: 24,
  /** Ícono dentro de una marca de 24. */
  iconSmall: 16,
  /** Punto del calendario. */
  dot: 8,
  iconEpisode: 28,
  iconStroke: 2,
} as const;
