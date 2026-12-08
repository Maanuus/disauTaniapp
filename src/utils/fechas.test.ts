import { aIsoLocal, formatearHora } from './fechas';

const fecha = new Date(2026, 11, 8, 4, 2, 5); // 8 dic 2026, 04:02:05 local

test('aIsoLocal usa la hora local con ceros a la izquierda', () => {
  expect(aIsoLocal(fecha)).toBe('2026-12-08T04:02:05');
});

test('formatearHora muestra horas y minutos', () => {
  expect(formatearHora(fecha)).toBe('04:02');
});
