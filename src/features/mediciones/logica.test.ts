import {
  aCambios,
  agruparPorDia,
  BORRADOR_VACIO,
  deMedicion,
  nuevaMedicion,
  revisar,
  textoMedicion,
  type Borrador,
  type Campo,
} from './logica';

const ahora = new Date(2026, 11, 22, 14, 32, 5);
const con = (cambios: Partial<Borrador>): Borrador => ({
  ...BORRADOR_VACIO,
  ...cambios,
});

test('sin valores está vacío, aunque tenga notas', () => {
  expect(revisar(con({ notas: 'hola' }))).toEqual({
    errores: {},
    avisos: {},
    vacio: true,
  });
});

test.each<[Campo, string, 'ok' | 'aviso' | 'error']>([
  ['pulso', '20', 'ok'],
  ['pulso', '250', 'ok'],
  ['pulso', '19', 'aviso'],
  ['pulso', '720', 'aviso'],
  ['pulso', '72,5', 'error'],
  ['pulso', 'abc', 'error'],
  ['saturacion', '100', 'ok'],
  ['saturacion', '101', 'aviso'],
  ['temperatura', '36,5', 'ok'],
  ['temperatura', '36.5', 'ok'],
  ['temperatura', '365', 'aviso'],
  ['temperatura', '36,', 'error'],
  ['peso', '19,9', 'aviso'],
])('%s "%s" da %s', (campo, texto, esperado) => {
  const { errores, avisos } = revisar(con({ [campo]: texto }));
  expect(campo in errores).toBe(esperado === 'error');
  expect(campo in avisos).toBe(esperado === 'aviso');
});

test('la presión pide los dos números', () => {
  expect(revisar(con({ presionAlta: '110' })).errores.presionBaja).toBeTruthy();
  expect(revisar(con({ presionBaja: '70' })).errores.presionAlta).toBeTruthy();
  expect(revisar(con({ presionAlta: '110', presionBaja: '70' }))).toMatchObject(
    { errores: {}, avisos: {} },
  );
});

test('presión al revés avisa sin impedir', () => {
  const { errores, avisos } = revisar(
    con({ presionAlta: '70', presionBaja: '110' }),
  );
  expect(errores).toEqual({});
  expect(avisos.presionBaja).toBeTruthy();
});

test('aCambios lee la coma, usa la hora de guardar y deja null lo vacío', () => {
  expect(
    aCambios(
      con({ temperatura: '36,5', posicion: 'dePie', notas: ' ' }),
      ahora,
    ),
  ).toEqual({
    ocurridoEn: '2026-12-22T14:32:05',
    presionAlta: null,
    presionBaja: null,
    pulso: null,
    saturacion: null,
    temperatura: 36.5,
    peso: null,
    posicion: null, // la temperatura no lleva posición
    notas: null,
    updatedAt: '2026-12-22T14:32:05',
  });
});

const completa = nuevaMedicion(
  'm1',
  con({
    presionAlta: '110',
    presionBaja: '70',
    pulso: '72',
    temperatura: '36,5',
    posicion: 'dePie',
    ocurridoEn: new Date(2026, 11, 21, 8, 0),
  }),
  ahora,
);

test('abrir y guardar sin tocar nada conserva la medición', () => {
  expect(nuevaMedicion('m1', deMedicion(completa), ahora)).toEqual(completa);
});

test('textoMedicion junta solo lo medido', () => {
  expect(textoMedicion(completa)).toBe(
    '110/70 mmHg · 72 lpm · 36,5 °C · De pie',
  );
  expect(textoMedicion({ ...completa, minutoDePie: 3 })).toContain(
    'De pie, 3 min',
  );
});

test('agruparPorDia separa los días y conserva el orden', () => {
  const hoy = nuevaMedicion('m2', con({ pulso: '80' }), ahora);
  expect(
    agruparPorDia([hoy, completa], ahora).map((d) => [
      d.titulo,
      d.mediciones.map((m) => m.id),
    ]),
  ).toEqual([
    ['Hoy', ['m2']],
    ['Ayer', ['m1']],
  ]);
});
