import {
  aIsoLocal,
  desdeIsoLocal,
  formatearHora,
  tituloDia,
  enSemanas,
} from './fechas';

const fecha = new Date(2026, 11, 8, 4, 2, 5); // 8 dic 2026, 04:02:05 local

test('aIsoLocal usa la hora local con ceros a la izquierda', () => {
  expect(aIsoLocal(fecha)).toBe('2026-12-08T04:02:05');
});

test('formatearHora muestra horas y minutos', () => {
  expect(formatearHora(fecha)).toBe('04:02');
});

test('desdeIsoLocal es la inversa de aIsoLocal', () => {
  expect(aIsoLocal(desdeIsoLocal('2026-12-08T04:02:05'))).toBe(
    '2026-12-08T04:02:05',
  );
});

test('tituloDia: Hoy, Ayer y el resto con día de la semana', () => {
  const ahora = new Date(2026, 11, 8, 0, 5);
  expect(tituloDia(new Date(2026, 11, 8, 23, 59), ahora)).toBe('Hoy');
  expect(tituloDia(new Date(2026, 11, 7, 23, 59), ahora)).toBe('Ayer');
  expect(tituloDia(new Date(2026, 11, 6), ahora)).toBe('Domingo 6/12');
  expect(tituloDia(new Date(2026, 10, 30), ahora)).toBe('Lunes 30/11');
});

test('enSemanas parte en lunes y completa los huecos', () => {
  // Diciembre de 2026 parte en martes.
  const dias = Array.from({ length: 31 }, (_, i) => i + 1);
  const semanas = enSemanas(dias, new Date(2026, 11, 1));
  expect(semanas).toHaveLength(5);
  expect(semanas[0]).toEqual([null, 1, 2, 3, 4, 5, 6]);
  expect(semanas[4]).toEqual([28, 29, 30, 31, null, null, null]);
});
