const dosDigitos = (n: number) => String(n).padStart(2, '0');

/** Fecha y hora local como texto ISO sin zona: `2026-12-08T14:32:05`. */
export function aIsoLocal(fecha: Date): string {
  const dia = `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
  return `${dia}T${formatearHora(fecha)}:${dosDigitos(fecha.getSeconds())}`;
}

/** Hora local `14:32`. */
export function formatearHora(fecha: Date): string {
  return `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;
}
