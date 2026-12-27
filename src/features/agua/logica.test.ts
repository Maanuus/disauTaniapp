import { leerMl, nuevaAgua, textoAgua } from './logica';

test('nuevaAgua anota los ml con la hora local', () => {
  expect(nuevaAgua('a1', new Date(2026, 11, 13, 14, 32, 5), 330)).toEqual({
    id: 'a1',
    ml: 330,
    ocurridoEn: '2026-12-13T14:32:05',
    createdAt: '2026-12-13T14:32:05',
    updatedAt: '2026-12-13T14:32:05',
  });
});

test.each([
  [0, 'Nada anotado aún'],
  [250, '0,25 L hoy'],
  [580, '0,58 L hoy'],
  [1250, '1,25 L hoy'],
  [2000, '2 L hoy'],
])('textoAgua(%i) es "%s"', (ml, texto) => {
  expect(textoAgua(ml)).toBe(texto);
});

test.each([
  ['330', 330],
  [' 1 ', 1],
  ['3000', 3000],
  ['3001', null],
  ['0', null],
  ['', null],
  ['1,5', null],
  ['-200', null],
])('leerMl("%s") es %p', (texto, ml) => {
  expect(leerMl(texto)).toBe(ml);
});
