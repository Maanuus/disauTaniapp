import { abrirBaseDePrueba } from '@/db/pruebas';

import { nuevoEpisodio } from './logica';
import {
  insertarEpisodio,
  listarEpisodios,
  quitarEpisodio,
} from './repositorio';
import { episodios } from './esquema';

const episodio = nuevoEpisodio(
  'desmayo',
  'a1',
  new Date(2026, 11, 8, 14, 32, 1),
);

test('guarda un episodio y lo lee igual', async () => {
  const base = await abrirBaseDePrueba();
  await insertarEpisodio(base, episodio);
  expect(await base.select().from(episodios)).toEqual([episodio]);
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
