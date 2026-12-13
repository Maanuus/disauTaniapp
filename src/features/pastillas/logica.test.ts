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
  textoRepeticion,
  tocaElDia,
  tomasDelDia,
  type BorradorPastilla,
} from './logica';
import type { Pastilla, Toma } from './esquema';

const completo: BorradorPastilla = {
  nombre: 'Fludrocortisona',
  dosis: '0,1',
  unidad: 'mg',
  horarios: ['20:00', '08:00'],
  repeticion: 'diaria',
  diasSemana: [],
  inicio: null,
  termino: null,
  notas: '  con comida  ',
  stock: '',
  porToma: '1',
  conteo: null,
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
    repeticion: 'diaria',
    diasSemana: null,
    inicio: null,
    termino: null,
    stock: null,
    porToma: null,
    stockDesde: null,
    updatedAt: '2026-12-08T09:00:00',
  });
});

test('aCambiosPastilla guarda días solo si es semanal, y el inicio solo si es día por medio', () => {
  const ahora = new Date(2026, 11, 8, 9, 0, 0);
  expect(
    aCambiosPastilla(
      { ...completo, repeticion: 'semanal', diasSemana: [5, 1] },
      ahora,
    ),
  ).toMatchObject({ repeticion: 'semanal', diasSemana: '[1,5]', inicio: null });
  expect(
    aCambiosPastilla(
      { ...completo, repeticion: 'diaMedio', inicio: '2026-12-08' },
      ahora,
    ),
  ).toMatchObject({
    repeticion: 'diaMedio',
    diasSemana: null,
    inicio: '2026-12-08',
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
      repeticion: null,
      diasSemana: null,
      inicio: null,
      termino: null,
      stock: null,
      porToma: null,
      stockDesde: null,
      createdAt: '',
      updatedAt: '',
      deletedAt: null,
    }),
  ).toEqual({
    nombre: 'Fludro',
    dosis: '0,1',
    unidad: 'mg',
    horarios: ['08:00'],
    repeticion: 'diaria',
    diasSemana: [],
    inicio: null,
    termino: null,
    stock: '',
    porToma: '1',
    conteo: null,
    notas: '',
  });
});

test('una repetición semanal sin días o diaria con fin antes del inicio no se guarda', () => {
  expect(
    camposInvalidos({ ...completo, repeticion: 'semanal', diasSemana: [] }),
  ).toEqual(['dias']);
  expect(
    camposInvalidos({ ...completo, repeticion: 'diaMedio', inicio: null }),
  ).toEqual(['inicio']);
  expect(
    camposInvalidos({
      ...completo,
      inicio: '2026-12-10',
      termino: '2026-12-01',
    }),
  ).toEqual(['termino']);
});

describe('repetición', () => {
  const base: Pastilla = {
    id: 'p1',
    nombre: 'Fludro',
    dosis: 1,
    unidad: 'mg',
    horarios: '["08:00"]',
    notas: null,
    repeticion: null,
    diasSemana: null,
    inicio: null,
    termino: null,
    stock: null,
    porToma: null,
    stockDesde: null,
    createdAt: '',
    updatedAt: '',
    deletedAt: null,
  };

  test('sin repetición (copias anteriores) toca todos los días', () => {
    expect(tocaElDia(base, '2026-12-08')).toBe(true);
  });

  test('día por medio alterna desde el inicio, también al cruzar meses', () => {
    const p = {
      ...base,
      repeticion: 'diaMedio' as const,
      inicio: '2026-12-30',
    };
    expect(tocaElDia(p, '2026-12-30')).toBe(true);
    expect(tocaElDia(p, '2026-12-31')).toBe(false);
    expect(tocaElDia(p, '2027-01-01')).toBe(true);
    expect(tocaElDia(p, '2026-12-29')).toBe(false);
  });

  test('días de la semana: 1 es lunes, 7 domingo', () => {
    // 2026-12-07 es lunes; 2026-12-13 es domingo.
    const p = { ...base, repeticion: 'semanal' as const, diasSemana: '[1,3]' };
    expect(tocaElDia(p, '2026-12-07')).toBe(true);
    expect(tocaElDia(p, '2026-12-08')).toBe(false);
    expect(tocaElDia(p, '2026-12-09')).toBe(true);
    expect(tocaElDia(p, '2026-12-13')).toBe(false);
  });

  test('el término corta la repetición, incluido ese día', () => {
    const p = { ...base, termino: '2026-12-10' };
    expect(tocaElDia(p, '2026-12-10')).toBe(true);
    expect(tocaElDia(p, '2026-12-11')).toBe(false);
  });

  test('textoRepeticion resume cómo se repite', () => {
    expect(textoRepeticion(base)).toBe('Todos los días');
    expect(
      textoRepeticion({
        repeticion: 'semanal',
        diasSemana: '[1,3,5]',
        inicio: null,
        termino: null,
      }),
    ).toBe('Lun · Mié · Vie');
    expect(
      textoRepeticion({
        repeticion: 'diaMedio',
        diasSemana: null,
        inicio: '2026-12-08',
        termino: '2027-01-31',
      }),
    ).toBe('Día por medio desde 08/12/2026 · hasta 31/01/2027');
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
    repeticion: null,
    diasSemana: null,
    inicio: null,
    termino: null,
    stock: null,
    porToma: null,
    stockDesde: null,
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
