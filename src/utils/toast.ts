/** Cuánto dura un aviso en pantalla. */
export const TOAST_DURATION_MS = 10000;

export type Toast = {
  /** Cambia con cada aviso nuevo, para distinguirlo del anterior. */
  id: number;
  message: string;
  /** Texto del botón del aviso (por ejemplo "Deshacer"). */
  actionLabel?: string;
  /** Segundo botón opcional, a la derecha del primero (por ejemplo "Detalles"). */
  secondaryLabel?: string;
};

export type ToastInput = Omit<Toast, 'id'>;

/** Un aviso nuevo reemplaza al que estaba: solo hay uno a la vez. */
export function showToast(current: Toast | null, input: ToastInput): Toast {
  return { ...input, id: (current?.id ?? 0) + 1 };
}

/**
 * Cierra el aviso `id`. Si ya fue reemplazado por otro, no hace nada: así el
 * temporizador del aviso viejo no apaga al nuevo.
 */
export function hideToast(current: Toast | null, id: number): Toast | null {
  return current?.id === id ? null : current;
}
