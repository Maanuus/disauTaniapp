import {
  aCambiosPastilla,
  aHoraTexto,
  borradorVacio,
  camposInvalidos,
  dePastilla,
  desdeHoraTexto,
  ordenarHorarios,
  textoHorarios,
  type BorradorPastilla,
} from './logica';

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
