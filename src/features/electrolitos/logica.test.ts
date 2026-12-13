import { nuevoElectrolito, textoElectrolito } from './logica';

const ahora = new Date(2026, 11, 13, 14, 32, 5);

test('nuevoElectrolito guarda el tipo, la hora y el nombre limpio', () => {
  expect(nuevoElectrolito('bebida', '  Suerox  ', 'e1', ahora)).toEqual({
    id: 'e1',
    tipo: 'bebida',
    nombre: 'Suerox',
    ocurridoEn: '2026-12-13T14:32:05',
    createdAt: '2026-12-13T14:32:05',
    updatedAt: '2026-12-13T14:32:05',
  });
});

test('un nombre vacío o solo con espacios queda como null', () => {
  expect(nuevoElectrolito('capsula', '   ', 'e2', ahora).nombre).toBeNull();
});

test('la lista muestra el nombre si existe, si no, el tipo', () => {
  const base = {
    id: 'e1',
    tipo: 'capsula' as const,
    ocurridoEn: '2026-12-13T14:32:05',
    createdAt: '',
    updatedAt: '',
  };
  expect(textoElectrolito({ ...base, nombre: null })).toBe(
    '14:32 · Cápsula efervescente',
  );
  expect(textoElectrolito({ ...base, tipo: 'bebida', nombre: 'Suerox' })).toBe(
    '14:32 · Suerox',
  );
});
