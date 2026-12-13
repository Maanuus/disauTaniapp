import type { Pastilla, Toma } from './esquema';
import { aCambiosPastilla, dePastilla } from './logica';
import { alertasStock, restante } from './stock';

const AHORA = new Date(2026, 11, 14, 10, 0); // lunes

const pastilla = (cambios: Partial<Pastilla> = {}): Pastilla => ({
  id: 'p',
  nombre: 'Losartán',
  dosis: 50,
  unidad: 'mg',
  horarios: '["08:00","20:00"]',
  notas: null,
  repeticion: null,
  diasSemana: null,
  inicio: null,
  termino: null,
  stock: 6,
  porToma: 1,
  stockDesde: '2026-12-14T09:00:00',
  createdAt: '2026-12-01T09:00:00',
  updatedAt: '2026-12-01T09:00:00',
  deletedAt: null,
  ...cambios,
});

const toma = (programadaPara: string, cambios: Partial<Toma> = {}): Toma => ({
  id: programadaPara,
  pastillaId: 'p',
  programadaPara,
  estado: 'tomada',
  registradaEn: programadaPara,
  createdAt: programadaPara,
  updatedAt: programadaPara,
  ...cambios,
});

test('resta solo las tomadas después del conteo', () => {
  const tomas = [
    toma('2026-12-14T08:00:00'), // antes del conteo
    toma('2026-12-14T20:00:00'),
    toma('2026-12-15T08:00:00', { estado: 'omitida' }),
  ];
  expect(restante(pastilla({ porToma: 0.5 }), tomas)).toBe(5.5);
});

test('sin stock no hay nada que calcular', () => {
  const sinStock = pastilla({
    stock: null,
    porToma: null,
    stockDesde: null,
  });
  expect(restante(sinStock, [])).toBeNull();
  expect(alertasStock([sinStock], [], AHORA)).toEqual([]);
});

test('avisa hasta qué día alcanza', () => {
  // 2 de hoy (ninguna respondida), 2 el 15 y 2 el 16.
  expect(alertasStock([pastilla()], [], AHORA)).toEqual([
    { pastillaId: 'p', nombre: 'Losartán', quedan: 6, hasta: '2026-12-16' },
  ]);
});

test('lo ya respondido hoy no se vuelve a descontar', () => {
  const [alerta] = alertasStock(
    [pastilla()],
    [toma('2026-12-14T08:00:00', { estado: 'omitida' })],
    AHORA,
  );
  expect(alerta.hasta).toBe('2026-12-16');
  expect(alertasStock([pastilla({ stock: 1 })], [], AHORA)[0].hasta).toBeNull();
});

test('no avisa si alcanza para más de 7 días', () => {
  expect(alertasStock([pastilla({ stock: 30 })], [], AHORA)).toEqual([]);
});

test('el día por medio y la semanal usan solo sus días', () => {
  const unaDiaria = { horarios: '["08:00"]', stock: 3 };
  expect(
    alertasStock(
      [
        pastilla({
          ...unaDiaria,
          repeticion: 'diaMedio',
          inicio: '2026-12-14',
        }),
      ],
      [],
      AHORA,
    )[0].hasta,
  ).toBe('2026-12-19');
  expect(
    alertasStock(
      [pastilla({ ...unaDiaria, repeticion: 'semanal', diasSemana: '[1]' })],
      [],
      AHORA,
    ),
  ).toEqual([]);
});

test('no avisa si el tratamiento termina antes de que se acabe', () => {
  expect(
    alertasStock([pastilla({ termino: '2026-12-16' })], [], AHORA),
  ).toEqual([]);
});

test('guardar sin tocar la cantidad conserva el conteo', () => {
  const borrador = dePastilla(pastilla(), 4);
  expect(borrador.stock).toBe('4');
  expect(aCambiosPastilla(borrador, AHORA)).toMatchObject({
    stock: 6,
    stockDesde: '2026-12-14T09:00:00',
  });
});

test('cambiar la cantidad es un conteo nuevo y vaciarla quita el stock', () => {
  const borrador = dePastilla(pastilla(), 4);
  expect(aCambiosPastilla({ ...borrador, stock: '30' }, AHORA)).toMatchObject({
    stock: 30,
    stockDesde: '2026-12-14T10:00:00',
  });
  expect(aCambiosPastilla({ ...borrador, stock: '' }, AHORA)).toMatchObject({
    stock: null,
    porToma: null,
    stockDesde: null,
  });
});
