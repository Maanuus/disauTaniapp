/**
 * Versión sin selector (iOS y web). Pendiente: iOS necesita su propio selector.
 * shortcut: no hace nada fuera de Android, cuándo: al pasar a iOS.
 */
export function abrirSelector(
  _modo: 'date' | 'time',
  _valor: Date,
  _ahora: Date,
  _alElegir: (fecha: Date) => void,
) {}
