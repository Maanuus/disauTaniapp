import { abrirBaseDePrueba } from '@/db/pruebas';

import { conNivel, nuevaAnotacion } from './logica';
import { guardarAnotacion, listarAnotacionesDelDia } from './repositorio';

const manana = new Date(2026, 11, 22, 9, 0);
const tarde = new Date(2026, 11, 22, 18, 0);
const otroDia = new Date(2026, 11, 23, 0, 0);

test('guarda varias al día y completa la misma fila', async () => {
  const base = await abrirBaseDePrueba();
  const primera = conNivel(nuevaAnotacion('s1', manana), 'mareo', 2, manana);
  await guardarAnotacion(base, primera);
  const completa = conNivel(primera, 'fatiga', 0, manana);
  await guardarAnotacion(base, completa);
  const segunda = conNivel(nuevaAnotacion('s2', tarde), 'nauseas', 1, tarde);
  await guardarAnotacion(base, segunda);
  await guardarAnotacion(
    base,
    conNivel(nuevaAnotacion('s3', otroDia), 'mareo', 1, otroDia),
  );

  expect(await listarAnotacionesDelDia(base, '2026-12-22')).toEqual([
    segunda,
    completa,
  ]);
});

test('una anotación borrada sale de la lista y se puede recuperar', async () => {
  const base = await abrirBaseDePrueba();
  const anotacion = conNivel(nuevaAnotacion('s1', manana), 'mareo', 2, manana);
  await guardarAnotacion(base, {
    ...anotacion,
    deletedAt: '2026-12-22T09:01:00',
  });
  expect(await listarAnotacionesDelDia(base, '2026-12-22')).toEqual([]);
  await guardarAnotacion(base, anotacion);
  expect(await listarAnotacionesDelDia(base, '2026-12-22')).toHaveLength(1);
});
