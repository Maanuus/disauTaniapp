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

/** Fecha `22/12/2026` a partir del texto ISO. */
export function formatearFecha(iso: string): string {
  return iso.slice(0, 10).split('-').reverse().join('/');
}

export const DIAS = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

/** Fecha local a partir del texto ISO (`2026-12-08T14:32:05` o solo el día). */
export function desdeIsoLocal(iso: string): Date {
  const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number);
  const [hora = 0, minuto = 0, segundo = 0] = iso
    .slice(11)
    .split(':')
    .map(Number);
  return new Date(anio, mes - 1, dia, hora, minuto, segundo);
}

/** Título de un día: "Hoy", "Ayer" o "Lunes 7/12". */
export function tituloDia(dia: Date, ahora: Date): string {
  const inicio = (f: Date) =>
    new Date(f.getFullYear(), f.getMonth(), f.getDate());
  const diferencia = Math.round(
    (inicio(ahora).getTime() - inicio(dia).getTime()) / 86_400_000,
  );
  if (diferencia === 0) return 'Hoy';
  if (diferencia === 1) return 'Ayer';
  return `${DIAS[dia.getDay()]} ${dia.getDate()}/${dia.getMonth() + 1}`;
}
