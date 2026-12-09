type Fila = { id: string; updatedAt: string };

/**
 * Qué escribir al restaurar. Nunca borra: si la copia trae un registro que
 * el teléfono no tiene, lo inserta; si lo tiene, gana la versión más reciente.
 */
export function planFusion<T extends Fila>(locales: T[], copia: T[]) {
  const porId = new Map(locales.map((fila) => [fila.id, fila]));
  const insertar: T[] = [];
  const actualizar: T[] = [];
  for (const fila of copia) {
    const local = porId.get(fila.id);
    if (!local) insertar.push(fila);
    else if (fila.updatedAt > local.updatedAt) actualizar.push(fila);
  }
  return { insertar, actualizar };
}
