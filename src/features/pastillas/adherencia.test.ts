import {
  adherencia,
  diasDelPeriodo,
  primerDia,
  tituloPeriodo,
} from './adherencia';
import type { HorarioPastilla, Pastilla, Toma } from './esquema';

// Miércoles 9 de diciembre de 2026, al mediodía.
const ahora = new Date(2026, 11, 9, 12, 0);
const semana = diasDelPeriodo('semana', 0, ahora);

const pastilla = (cambios: Partial<Pastilla> = {}) =>
  ({
    id: 'p1',
    nombre: 'Fludrocortisona',
    horarios: '["08:00","20:00"]',
    repeticion: null,
    diasSemana: null,
    inicio: null,
    termino: null,
    createdAt: '2026-12-07T07:00:00',
    deletedAt: null,
    ...cambios,
  }) as Pastilla;

const toma = (programadaPara: string, estado = 'tomada') =>
  ({ pastillaId: 'p1', programadaPara, estado }) as Toma;

const version = (desde: string, horarios: string) =>
  ({
    pastillaId: 'p1',
    desde,
    horarios,
    repeticion: 'diaria',
    diasSemana: null,
    inicio: null,
    termino: null,
  }) as HorarioPastilla;

test('la semana va de lunes a domingo y el mes completo', () => {
  expect([semana[0], semana[6]]).toEqual(['2026-12-07', '2026-12-13']);
  const anterior = diasDelPeriodo('semana', 1, ahora);
  expect(anterior[0]).toBe('2026-11-30');
  const mes = diasDelPeriodo('mes', 1, ahora);
  expect([mes.length, mes[0], mes[29]]).toEqual([
    30,
    '2026-11-01',
    '2026-11-30',
  ]);
  expect(tituloPeriodo('semana', anterior)).toBe('30/11 al 6/12');
  expect(tituloPeriodo('mes', mes)).toBe('Noviembre 2026');
});

test('cuenta lo que ya tocaba: omitidas y sin marcar no suman, las futuras no cuentan', () => {
  const r = adherencia(
    [pastilla()],
    [],
    [toma('2026-12-07T08:00:00'), toma('2026-12-07T20:00:00', 'omitida')],
    semana,
    ahora,
  );
  // Lunes 2, martes 2, miércoles solo la de las 08:00.
  expect([r.tomadas, r.total]).toEqual([1, 5]);
  expect(r.dias.map((d) => d.total)).toEqual([2, 2, 1, 0, 0, 0, 0]);
  expect(r.pastillas).toEqual([
    { id: 'p1', nombre: 'Fludrocortisona', tomadas: 1, total: 5 },
  ]);
});

test('no cuenta lo anterior a agregarla ni lo posterior a borrarla', () => {
  const r = adherencia(
    [
      pastilla({
        createdAt: '2026-12-07T12:00:00',
        deletedAt: '2026-12-08T12:00:00',
      }),
    ],
    [],
    [],
    semana,
    ahora,
  );
  expect(r.dias.map((d) => d.total)).toEqual([1, 1, 0, 0, 0, 0, 0]);
});

test('una toma adelantada cuenta aunque su hora no haya llegado', () => {
  const r = adherencia(
    [pastilla()],
    [],
    [toma('2026-12-09T20:00:00')],
    semana,
    ahora,
  );
  expect(r.dias[2]).toMatchObject({ tomadas: 1, total: 2 });
});

test('los días pasados usan el horario que regía entonces', () => {
  const r = adherencia(
    [pastilla({ horarios: '["09:00"]' })],
    [
      version('2026-12-08T10:00:00', '["09:00"]'),
      version('2026-12-07T07:00:00', '["08:00","20:00"]'),
    ],
    [toma('2026-12-08T08:00:00')],
    semana,
    ahora,
  );
  // Lunes 08 y 20; martes 08 (antes del cambio); miércoles 09.
  expect(r.dias.map((d) => d.total).slice(0, 3)).toEqual([2, 1, 1]);
  expect(r.tomadas).toBe(1);
});

test('sin pastillas no hay primer día ni totales', () => {
  expect(primerDia([])).toBeNull();
  expect(primerDia([pastilla()])).toBe('2026-12-07');
  expect(adherencia([], [], [], semana, ahora).total).toBe(0);
});
