import { abrirBaseDePrueba } from '@/db/pruebas';

import { aCambios, BORRADOR_VACIO, deMedicion, nuevaMedicion } from './logica';
import {
  actualizarMedicion,
  borrarMedicion,
  insertarMedicion,
  listarMediciones,
  obtenerMedicion,
} from './repositorio';

const crear = (id: string, hora: number) =>
  nuevaMedicion(
    id,
    { ...BORRADOR_VACIO, temperatura: '36,5' },
    new Date(2026, 11, 22, hora),
  );

test('guarda decimales, lista lo más nuevo primero y corrige', async () => {
  const base = await abrirBaseDePrueba();
  const temprano = crear('m1', 8);
  const tarde = crear('m2', 20);
  await insertarMedicion(base, temprano);
  await insertarMedicion(base, tarde);
  expect(await listarMediciones(base)).toEqual([tarde, temprano]);

  await actualizarMedicion(base, 'm1', { temperatura: 37.2 });
  expect(await obtenerMedicion(base, 'm1')).toEqual({
    ...temprano,
    temperatura: 37.2,
  });
});

test('corregir una toma del test de pie conserva su minuto y su test', async () => {
  const base = await abrirBaseDePrueba();
  const toma = { ...crear('m1', 8), minutoDePie: 3, testId: 't1' };
  await insertarMedicion(base, toma);
  await actualizarMedicion(
    base,
    'm1',
    aCambios({ ...deMedicion(toma), pulso: '90' }, new Date(2026, 11, 22, 9)),
  );
  expect(await obtenerMedicion(base, 'm1')).toMatchObject({
    pulso: 90,
    minutoDePie: 3,
    testId: 't1',
  });
});

test('borrar saca la medición de la lista', async () => {
  const base = await abrirBaseDePrueba();
  await insertarMedicion(base, crear('m1', 8));
  await borrarMedicion(base, 'm1', '2026-12-22T09:00:00');
  expect(await listarMediciones(base)).toEqual([]);
  expect(await obtenerMedicion(base, 'm1')).toBeNull();
});
