import { cifrarCopia, contrasenaValida, descifrarCopia } from './copiaCifrada';

// Pocas iteraciones: el costo real (310 000) es para el teléfono, no para las pruebas.
const ITER = 1000;

test('la copia se descifra con la misma contraseña', () => {
  const sobre = cifrarCopia('{"hola":"mundo"}', 'clave-larga-1', ITER);
  expect(descifrarCopia(sobre, 'clave-larga-1')).toBe('{"hola":"mundo"}');
});

test('una contraseña distinta no descifra la copia', () => {
  const sobre = cifrarCopia('datos', 'clave-larga-1', ITER);
  expect(() => descifrarCopia(sobre, 'otra-clave-2')).toThrow(
    'Contraseña incorrecta',
  );
});

test('un archivo alterado no se descifra', () => {
  const sobre = JSON.parse(cifrarCopia('datos', 'clave-larga-1', ITER));
  sobre.datos = sobre.datos.replace(/^./, (c: string) =>
    c === '0' ? '1' : '0',
  );
  expect(() =>
    descifrarCopia(JSON.stringify(sobre), 'clave-larga-1'),
  ).toThrow();
});

test('cada copia usa sal y nonce nuevos', () => {
  const a = cifrarCopia('datos', 'clave-larga-1', ITER);
  const b = cifrarCopia('datos', 'clave-larga-1', ITER);
  expect(a).not.toBe(b);
});

test('un texto que no es JSON se rechaza con mensaje claro', () => {
  expect(() => descifrarCopia('no es json', 'clave-larga-1')).toThrow(
    'no es una copia',
  );
});

test('la contraseña necesita al menos 8 caracteres', () => {
  expect(contrasenaValida('1234567')).toBe(false);
  expect(contrasenaValida('12345678')).toBe(true);
});
