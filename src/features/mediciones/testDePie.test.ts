import { BORRADOR_VACIO, nuevaMedicion } from './logica';
import {
  avanzarReloj,
  cambioPulso,
  faltan,
  formatearReloj,
  pararse,
  siguiente,
  TEST_INICIAL,
} from './testDePie';

const INICIO = new Date(2026, 11, 22, 10, 0).getTime();
const seg = (segundos: number) => INICIO + segundos * 1000;
const recienParada = pararse(siguiente(TEST_INICIAL), INICIO);

test('acostada → lista → de pie', () => {
  expect(siguiente(TEST_INICIAL).fase).toBe('lista');
  expect(recienParada).toMatchObject({ fase: 'dePie', paso: 0 });
  expect(faltan(recienParada)).toBe(60);
});

test('toca justo al cumplirse el minuto, no antes', () => {
  expect(faltan(avanzarReloj(recienParada, seg(59.5)))).toBe(1);
  expect(faltan(avanzarReloj(recienParada, seg(60)))).toBe(0);
});

test('guardar con atraso no corre el minuto siguiente', () => {
  const tarde = siguiente(avanzarReloj(recienParada, seg(100)));
  expect(tarde.paso).toBe(1);
  expect(faltan(tarde)).toBe(80); // 180 - 100
});

test('al volver a la app salta al minuto que corresponde', () => {
  expect(avanzarReloj(recienParada, seg(200)).paso).toBe(1);
  expect(avanzarReloj(recienParada, seg(900))).toMatchObject({
    fase: 'dePie',
    paso: 2,
  });
});

test('si estaba escribiendo, no le cambia el paso ni borra lo escrito', () => {
  const escribiendo = {
    ...recienParada,
    borrador: { ...BORRADOR_VACIO, pulso: '10' },
  };
  expect(avanzarReloj(escribiendo, seg(200))).toMatchObject({
    paso: 0,
    borrador: { pulso: '10' },
  });
});

test('después del último minuto viene el resumen', () => {
  const ultimo = avanzarReloj(recienParada, seg(300));
  expect(ultimo.paso).toBe(2);
  expect(siguiente(ultimo).fase).toBe('resumen');
});

test('formatearReloj', () => {
  expect(formatearReloj(65)).toBe('1:05');
  expect(formatearReloj(0)).toBe('0:00');
});

test('cambioPulso compara con la acostada', () => {
  const con = (pulso: string) =>
    nuevaMedicion('m', { ...BORRADOR_VACIO, pulso }, new Date(INICIO));
  expect(cambioPulso(con('70'), con('102'))).toBe('+32 lpm');
  expect(cambioPulso(con('70'), con('65'))).toBe('−5 lpm');
  expect(cambioPulso(con('70'), con('70'))).toBe('0 lpm');
  expect(cambioPulso(con(''), con('70'))).toBeNull();
  expect(cambioPulso(undefined, con('70'))).toBeNull();
});
