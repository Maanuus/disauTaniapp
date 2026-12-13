import type { Pastilla, Toma } from '@/features/pastillas/esquema';

import {
  horaInsistencia,
  insistenciasPendientes,
  MAXIMO_POSPOSICIONES,
  proximosAvisos,
  siguientePosposicion,
} from './logica';

test('la insistencia va 15 minutos después de la toma', () => {
  expect(horaInsistencia('2026-12-08T20:00:00')).toBe('2026-12-08T20:15:00');
});

test('la insistencia cruza la medianoche', () => {
  expect(horaInsistencia('2026-12-08T23:50:00')).toBe('2026-12-09T00:05:00');
});

const pastilla = (
  id: string,
  horarios: string[],
  extra: Partial<Pastilla> = {},
): Pastilla => ({
  id,
  nombre: `Pastilla ${id}`,
  dosis: 1,
  unidad: 'comprimido',
  repeticion: null,
  diasSemana: null,
  inicio: null,
  termino: null,
  stock: null,
  porToma: null,
  stockDesde: null,
  horarios: JSON.stringify(horarios),
  notas: null,
  createdAt: '2026-12-01T09:00:00',
  updatedAt: '2026-12-01T09:00:00',
  deletedAt: null,
  ...extra,
});

const toma = (pastillaId: string, programadaPara: string): Toma => ({
  id: `${pastillaId}-${programadaPara}`,
  pastillaId,
  programadaPara,
  estado: 'tomada',
  registradaEn: programadaPara,
  createdAt: programadaPara,
  updatedAt: programadaPara,
});

const ahora = new Date(2026, 11, 8, 10, 0, 0); // 8 dic 2026, 10:00

test('avisa solo las tomas de hoy que aún no llegan', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['08:00', '20:00'])],
    [],
    ahora,
    0,
  );
  expect(avisos.map((a) => a.programadaPara)).toEqual(['2026-12-08T20:00:00']);
});

test('incluye los días siguientes dentro de la ventana, en orden', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['08:00', '20:00'])],
    [],
    ahora,
    1,
  );
  expect(avisos.map((a) => a.programadaPara)).toEqual([
    '2026-12-08T20:00:00',
    '2026-12-09T08:00:00',
    '2026-12-09T20:00:00',
  ]);
});

test('no repite las tomas ya respondidas', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['20:00'])],
    [toma('a', '2026-12-08T20:00:00')],
    ahora,
    0,
  );
  expect(avisos).toEqual([]);
});

test('ignora las pastillas borradas', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['20:00'], { deletedAt: '2026-12-07T10:00:00' })],
    [],
    ahora,
    0,
  );
  expect(avisos).toEqual([]);
});

test('respeta el máximo de avisos y se queda con los más cercanos', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['11:00', '12:00', '13:00'])],
    [],
    ahora,
    1,
    4,
  );
  expect(avisos.map((a) => a.programadaPara)).toEqual([
    '2026-12-08T11:00:00',
    '2026-12-08T12:00:00',
    '2026-12-08T13:00:00',
    '2026-12-09T11:00:00',
  ]);
});

test('cruza la medianoche sin perder el día siguiente', () => {
  const tarde = new Date(2026, 11, 8, 23, 30, 0);
  const avisos = proximosAvisos([pastilla('a', ['00:15'])], [], tarde, 2);
  expect(avisos.map((a) => a.programadaPara)).toEqual([
    '2026-12-09T00:15:00',
    '2026-12-10T00:15:00',
  ]);
});

test('formatea la dosis con coma decimal', () => {
  const avisos = proximosAvisos(
    [pastilla('a', ['20:00'], { dosis: 0.5, unidad: 'mg' })],
    [],
    ahora,
    0,
  );
  expect(avisos[0].dosis).toBe('0,5 mg');
});

test('las posposiciones se limitan al máximo', () => {
  expect(siguientePosposicion(0)).toBe(1);
  expect(siguientePosposicion(MAXIMO_POSPOSICIONES - 1)).toBe(
    MAXIMO_POSPOSICIONES,
  );
  expect(siguientePosposicion(MAXIMO_POSPOSICIONES)).toBeNull();
});

describe('insistenciasPendientes', () => {
  const ahoraInsistir = new Date(2026, 11, 8, 20, 10, 0); // 10 min después de las 20:00

  test('una toma vencida hace 10 min sin responder sigue con insistencia', () => {
    const avisos = insistenciasPendientes(
      [pastilla('a', ['20:00'])],
      [],
      ahoraInsistir,
    );
    expect(avisos.map((a) => a.programadaPara)).toEqual([
      '2026-12-08T20:00:00',
    ]);
  });

  test('no incluye tomas ya respondidas, futuras ni con insistencia vencida', () => {
    const pastillas = [pastilla('a', ['20:00', '21:00', '08:00'])];
    expect(
      insistenciasPendientes(
        pastillas,
        [toma('a', '2026-12-08T20:00:00')],
        ahoraInsistir,
      ),
    ).toEqual([]);
    expect(
      insistenciasPendientes(
        [pastilla('a', ['20:00'])],
        [],
        new Date(2026, 11, 8, 20, 20, 0),
      ),
    ).toEqual([]);
    expect(
      insistenciasPendientes([pastilla('a', ['21:00'])], [], ahoraInsistir),
    ).toEqual([]);
  });
});
