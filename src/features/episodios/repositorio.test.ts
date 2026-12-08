import { abrirBaseDePrueba } from '@/db/pruebas';

import { nuevoEpisodio } from './logica';
import {
  actualizarEpisodio,
  borrarEpisodio,
  insertarEpisodio,
  listarEpisodios,
  obtenerEpisodio,
  quitarEpisodio,
} from './repositorio';
import { episodios } from './esquema';

test('actualizarEpisodio cambia solo los campos enviados', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  await actualizarEpisodio(base, 'a1', { duracion: 'segundos', notas: 'hola' });
  expect(await obtenerEpisodio(base, 'a1')).toMatchObject({
    tipo: 'desmayo',
    duracion: 'segundos',
    notas: 'hola',
  });
});

test('borrarEpisodio es suave: sale de la lista pero el dato queda', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  await borrarEpisodio(base, 'a1', '2026-12-09T09:00:00');
  expect(await listarEpisodios(base)).toEqual([]);
  expect(await obtenerEpisodio(base, 'a1')).toMatchObject({
    deletedAt: '2026-12-09T09:00:00',
  });
});

test('obtenerEpisodio devuelve null si no existe', async () => {
  const base = await abrirBaseDePrueba();
  expect(await obtenerEpisodio(base, 'nada')).toBeNull();
});

const episodio = nuevoEpisodio(
  'desmayo',
  'a1',
  new Date(2026, 11, 8, 14, 32, 1),
);

test('guarda un episodio y lo lee igual', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  expect(await base.select().from(episodios)).toMatchObject([episodio]);
});

test('quitarEpisodio borra solo ese episodio', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  await insertarEpisodio(base, { ...episodio, id: 'b2' });
  await quitarEpisodio(base, 'a1');
  expect((await base.select().from(episodios)).map((e) => e.id)).toEqual([
    'b2',
  ]);
});

test('listarEpisodios deja fuera los borrados y ordena lo nuevo primero', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  await insertarEpisodio(base, {
    ...episodio,
    id: 'b2',
    ocurridoEn: '2026-12-09T10:00:00',
  });
  await insertarEpisodio(base, {
    ...episodio,
    id: 'c3',
    deletedAt: '2026-12-09T11:00:00',
  });
  expect((await listarEpisodios(base)).map((e) => e.id)).toEqual(['b2', 'a1']);
});
