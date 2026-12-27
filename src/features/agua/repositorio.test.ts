import { abrirBaseDePrueba } from '@/db/pruebas';

import { nuevaAgua } from './logica';
import { insertarAgua, quitarAgua, totalAguaDelDia } from './repositorio';

test('totalAguaDelDia suma solo los vasos de ese día', async () => {
  const base = await abrirBaseDePrueba();
  await insertarAgua(base, nuevaAgua('a1', new Date(2026, 11, 13, 9, 0), 250));
  await insertarAgua(
    base,
    nuevaAgua('a2', new Date(2026, 11, 13, 23, 59), 250),
  );
  await insertarAgua(base, nuevaAgua('a3', new Date(2026, 11, 14, 0, 0), 250));

  expect(await totalAguaDelDia(base, '2026-12-13')).toBe(500);
  expect(await totalAguaDelDia(base, '2026-12-12')).toBe(0);
});

test('quitarAgua borra el vaso (Deshacer)', async () => {
  const base = await abrirBaseDePrueba();
  await insertarAgua(base, nuevaAgua('a1', new Date(2026, 11, 13, 9, 0), 250));
  await quitarAgua(base, 'a1');
  expect(await totalAguaDelDia(base, '2026-12-13')).toBe(0);
});
