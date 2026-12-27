import { abrirBaseDePrueba } from '@/db/pruebas';

import { BORRADOR_VACIO, nuevoControl } from './logica';
import {
  actualizarControl,
  borrarControl,
  insertarControl,
  listarControles,
  obtenerControl,
} from './repositorio';

const control = nuevoControl(
  'c1',
  { ...BORRADOR_VACIO, dia: '2027-01-12' },
  new Date(2026, 11, 22),
);

test('guarda sin hora, corrige y borra con borrado suave', async () => {
  const base = await abrirBaseDePrueba();
  await insertarControl(base, control);
  expect(await listarControles(base)).toEqual([control]);

  await actualizarControl(base, 'c1', { hora: '10:30' });
  expect(await obtenerControl(base, 'c1')).toEqual({
    ...control,
    hora: '10:30',
  });

  await borrarControl(base, 'c1', '2026-12-23T09:00:00');
  expect(await listarControles(base)).toEqual([]);
  expect(await obtenerControl(base, 'c1')).toBeNull();
});
