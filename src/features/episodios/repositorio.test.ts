import { abrirBaseDePrueba } from '@/db/pruebas';

import { nuevoEpisodio } from './logica';
import { insertarEpisodio, quitarEpisodio } from './repositorio';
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
