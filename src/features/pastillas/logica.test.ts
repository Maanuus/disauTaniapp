import {
  aCambiosPastilla,
  aHoraTexto,
  borradorVacio,
  camposInvalidos,
  dePastilla,
  desdeHoraTexto,
  nuevaToma,
  ordenarHorarios,
  textoHorarios,
  tomasDelDia,
  type BorradorPastilla,
} from './logica';
import type { Pastilla, Toma } from './esquema';

const completo: BorradorPastilla = {
  nombre: 'Fludrocortisona',
  dosis: '0,1',
  unidad: 'mg',
  horarios: ['20:00', '08:00'],
  notas: '  con comida  ',
};

test('un borrador vacío falta en todos los campos', () => {
  expect(camposInvalidos(borradorVacio())).toEqual([
    'nombre',
    'dosis',
    'unidad',
    'horarios',
  ]);
});

test('un borrador completo no tiene campos inválidos', () => {
  expect(camposInvalidos(completo)).toEqual([]);
});

test('la dosis acepta coma y rechaza cero, letras y vacío', () => {
  expect(camposInvalidos({ ...completo, dosis: '2,5' })).toEqual([]);
  expect(camposInvalidos({ ...completo, dosis: '0' })).toEqual(['dosis']);
  expect(camposInvalidos({ ...completo, dosis: 'abc' })).toEqual(['dosis']);
});

test('un horario debe ser HH:MM válido', () => {
  expect(camposInvalidos({ ...completo, horarios: ['8:00'] })).toEqual([
    'horarios',
  ]);
  expect(camposInvalidos({ ...completo, horarios: ['25:00'] })).toEqual([
    'horarios',
  ]);
});

test('ordenarHorarios quita repetidos y ordena', () => {
  expect(ordenarHorarios(['20:00', '08:00', '20:00'])).toEqual([
    '08:00',
    '20:00',
  ]);
  expect(textoHorarios(['08:00', '20:00'])).toBe('08:00 · 20:00');
});

test('aCambiosPastilla devuelve null si algo falta', () => {
  expect(aCambiosPastilla(borradorVacio(), new Date())).toBeNull();
});

test('aCambiosPastilla limpia el texto y deja notas vacías como null', () => {
  const cambios = aCambiosPastilla(
    { ...completo, nombre: '  Fludro  ', notas: '   ' },
    new Date(2026, 11, 8, 9, 0, 0),
  );
  expect(cambios).toEqual({
    nombre: 'Fludro',
    dosis: 0.1,
    unidad: 'mg',
    horarios: '["08:00","20:00"]',
    notas: null,
    updatedAt: '2026-12-08T09:00:00',
  });
});

test('dePastilla arma el borrador para editar', () => {
  expect(
    dePastilla({
      id: 'p1',
      nombre: 'Fludro',
      dosis: 0.1,
      unidad: 'mg',
      horarios: '["08:00"]',
      notas: null,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }),
  ).toEqual({
    nombre: 'Fludro',
    dosis: '0,1',
    unidad: 'mg',
    horarios: ['08:00'],
    notas: '',
  });
});

test('la hora del selector va y vuelve como HH:MM', () => {
  const dia = new Date(2026, 11, 8);
  expect(aHoraTexto(desdeHoraTexto('07:05', dia))).toBe('07:05');
});

describe('tomasDelDia', () => {
  const pastilla = (
    id: string,
    nombre: string,
    horarios: string[],
  ): Pastilla => ({
    id,
    nombre,
    dosis: 0.1,
    unidad: 'mg',
    horarios: JSON.stringify(horarios),
    notas: null,
    createdAt: '2026-12-01T09:00:00',
    updatedAt: '2026-12-01T09:00:00',
    deletedAt: null,
  });
  const ahora = new Date(2026, 11, 8, 12, 0, 0);
  const registro = (pastillaId: string, hora: string): Toma => ({
    id: `r-${pastillaId}-${hora}`,
    pastillaId,
    programadaPara: `2026-12-08T${hora}:00`,
    estado: 'tomada',
    registradaEn: '2026-12-08T08:12:00',
    createdAt: '2026-12-08T08:12:00',
    updatedAt: '2026-12-08T08:12:00',
  });

  test('una toma pasada sin registro está perdida; una futura, pendiente', () => {
    const filas = tomasDelDia(
      [pastilla('p1', 'Fludro', ['08:00', '20:00'])],
      [],
      ahora,
    );
    expect(filas.map((f) => [f.hora, f.estado])).toEqual([
      ['08:00', 'perdida'],
      ['20:00', 'pendiente'],
    ]);
  });

  test('una toma con registro muestra su estado y la hora marcada', () => {
    const filas = tomasDelDia(
      [pastilla('p1', 'Fludro', ['08:00'])],
      [registro('p1', '08:00')],
      ahora,
    );
    expect(filas[0]).toMatchObject({
      estado: 'tomada',
      tomaId: 'r-p1-08:00',
      registradaEn: '2026-12-08T08:12:00',
    });
  });

  test('ordena por hora y luego por nombre, y da la dosis con coma', () => {
    const filas = tomasDelDia(
      [
        pastilla('p2', 'Ibuprofeno', ['08:00']),
        pastilla('p1', 'Fludro', ['08:00']),
      ],
      [],
      ahora,
    );
    expect(filas.map((f) => f.nombre)).toEqual(['Fludro', 'Ibuprofeno']);
    expect(filas[0].dosis).toBe('0,1 mg');
  });

  test('nuevaToma guarda la hora real y el horario programado', () => {
    expect(
      nuevaToma('p1', '2026-12-08T08:00:00', 'omitida', 'x', ahora),
    ).toMatchObject({
      pastillaId: 'p1',
      programadaPara: '2026-12-08T08:00:00',
      estado: 'omitida',
      registradaEn: '2026-12-08T12:00:00',
    });
  });
});
