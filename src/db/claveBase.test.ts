import { esClaveValida, pragmaClave } from './claveBase';

const CLAVE = 'a'.repeat(64);

test('acepta solo 64 caracteres hexadecimales', () => {
  expect(esClaveValida(CLAVE)).toBe(true);
  expect(esClaveValida('a'.repeat(63))).toBe(false);
  expect(esClaveValida(`${'a'.repeat(63)}z`)).toBe(false);
});

test('arma el PRAGMA key en formato hexadecimal de SQLCipher', () => {
  expect(pragmaClave(CLAVE)).toBe(`PRAGMA key = "x'${CLAVE}'"`);
});

test('rechaza una clave que no sea hexadecimal (evita inyectar SQL)', () => {
  expect(() => pragmaClave('"; DROP TABLE episodios; --')).toThrow();
});
