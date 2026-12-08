import { pastillas } from '@/features/pastillas/esquema';

import { abrirBaseDePrueba } from './pruebas';
import { exportarDatos, fusionarDatos } from './copia';

const pastilla = (
  id: string,
  nombre: string,
  updatedAt: string,
): typeof pastillas.$inferInsert => ({
  id,
  nombre,
  dosis: 1,
  unidad: 'comprimido',
  horarios: '["08:00"]',
  notas: null,
  createdAt: '2026-12-01T09:00:00',
  updatedAt,
  deletedAt: null,
});

async function nombres(base: Awaited<ReturnType<typeof abrirBaseDePrueba>>) {
  const filas = await base.select().from(pastillas);
  return filas.map((p) => `${p.id}:${p.nombre}`).sort();
}

test('una copia restaurada en un teléfono vacío trae los mismos datos', async () => {
  const origen = await abrirBaseDePrueba();
  await origen
    .insert(pastillas)
    .values(pastilla('a', 'Ajuste', '2026-12-01T09:00:00'));
  const copia = await exportarDatos(origen);

  const destino = await abrirBaseDePrueba();
  await fusionarDatos(destino, copia);
  expect(await nombres(destino)).toEqual(['a:Ajuste']);
});

test('restaurar no borra lo que ya hay en el teléfono', async () => {
  const origen = await abrirBaseDePrueba();
  await origen
    .insert(pastillas)
    .values(pastilla('a', 'Ajuste', '2026-12-01T09:00:00'));
  const copia = await exportarDatos(origen);

  const destino = await abrirBaseDePrueba();
  await destino
    .insert(pastillas)
    .values(pastilla('b', 'Posterior', '2026-12-09T09:00:00'));
  await fusionarDatos(destino, copia);
  expect(await nombres(destino)).toEqual(['a:Ajuste', 'b:Posterior']);
});

test('un registro del teléfono más nuevo que la copia no se reemplaza', async () => {
  const origen = await abrirBaseDePrueba();
  await origen
    .insert(pastillas)
    .values(pastilla('a', 'Versión vieja', '2026-12-01T09:00:00'));
  const copia = await exportarDatos(origen);

  const destino = await abrirBaseDePrueba();
  await destino
    .insert(pastillas)
    .values(pastilla('a', 'Versión nueva', '2026-12-09T09:00:00'));
  await fusionarDatos(destino, copia);
  expect(await nombres(destino)).toEqual(['a:Versión nueva']);
});

test('rechaza un archivo que no tiene el formato de la app', async () => {
  const destino = await abrirBaseDePrueba();
  await expect(fusionarDatos(destino, '{"otra":1}')).rejects.toThrow('Formato');
});
