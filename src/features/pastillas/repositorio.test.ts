import { abrirBaseDePrueba } from '@/db/pruebas';

import type { NuevaPastilla } from './esquema';
import {
  actualizarPastilla,
  borrarPastilla,
  insertarPastilla,
  insertarToma,
  listarHorarios,
  listarPastillas,
  listarTomasDelDia,
  obtenerPastilla,
  quitarToma,
  registrarToma,
} from './repositorio';

const pastilla: NuevaPastilla = {
  id: 'p1',
  nombre: 'Fludrocortisona',
  dosis: 0.1,
  unidad: 'mg',
  horarios: '["08:00"]',
  notas: null,
  createdAt: '2026-12-08T09:00:00',
  updatedAt: '2026-12-08T09:00:00',
  deletedAt: null,
};

test('guarda una pastilla y la lee igual', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  expect(await obtenerPastilla(base, 'p1')).toMatchObject(pastilla);
});

test('actualizarPastilla cambia solo lo enviado', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  await actualizarPastilla(base, 'p1', {
    nombre: 'Fludro',
    dosis: 0.2,
    unidad: 'mg',
    horarios: '["20:00"]',
    notas: 'con comida',
    repeticion: 'diaria',
    diasSemana: null,
    inicio: null,
    termino: null,
    stock: null,
    porToma: null,
    stockDesde: null,
    updatedAt: '2026-12-09T10:00:00',
  });
  expect(await obtenerPastilla(base, 'p1')).toMatchObject({
    nombre: 'Fludro',
    dosis: 0.2,
    horarios: '["20:00"]',
    notas: 'con comida',
  });
});

test('borrarPastilla es suave: sale de la lista pero el dato queda', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  await borrarPastilla(base, 'p1', '2026-12-09T09:00:00');
  expect(await listarPastillas(base)).toEqual([]);
  expect(await obtenerPastilla(base, 'p1')).toMatchObject({
    deletedAt: '2026-12-09T09:00:00',
  });
});

test('listarPastillas ordena por nombre y deja fuera las borradas', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, { ...pastilla, nombre: 'Zolpidem' });
  await insertarPastilla(base, { ...pastilla, id: 'p2', nombre: 'Ácido' });
  await insertarPastilla(base, {
    ...pastilla,
    id: 'p3',
    nombre: 'Borrada',
    deletedAt: '2026-12-09T11:00:00',
  });
  expect((await listarPastillas(base)).map((p) => p.nombre)).toEqual([
    'Ácido',
    'Zolpidem',
  ]);
});

test('listarTomasDelDia trae solo las tomas de ese día, y quitarToma las borra', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  const toma = (id: string, programadaPara: string) => ({
    id,
    pastillaId: 'p1',
    programadaPara,
    estado: 'tomada' as const,
    registradaEn: programadaPara,
    createdAt: programadaPara,
    updatedAt: programadaPara,
  });
  await insertarToma(base, toma('t1', '2026-12-08T08:00:00'));
  await insertarToma(base, toma('t2', '2026-12-09T08:00:00'));

  const delDia = await listarTomasDelDia(base, '2026-12-08');
  expect(delDia.map((t) => t.id)).toEqual(['t1']);

  await quitarToma(base, 't1');
  expect(await listarTomasDelDia(base, '2026-12-08')).toEqual([]);
});

test('registrarToma: la última respuesta reemplaza a la anterior', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  const respuesta = (
    id: string,
    estado: 'tomada' | 'omitida',
    hora: string,
  ) => ({
    id,
    pastillaId: 'p1',
    programadaPara: '2026-12-08T08:00:00',
    estado,
    registradaEn: hora,
    createdAt: hora,
    updatedAt: hora,
  });
  await registrarToma(base, respuesta('t1', 'omitida', '2026-12-08T08:10:00'));
  await registrarToma(base, respuesta('t2', 'tomada', '2026-12-08T08:20:00'));

  const delDia = await listarTomasDelDia(base, '2026-12-08');
  expect(delDia).toHaveLength(1);
  expect(delDia[0]).toMatchObject({
    estado: 'tomada',
    registradaEn: '2026-12-08T08:20:00',
  });
});

test('el historial de horarios solo se llena cuando el horario cambia', async () => {
  const base = await abrirBaseDePrueba();
  await insertarPastilla(base, pastilla);
  const cambios = {
    nombre: 'Fludrocortisona',
    dosis: 0.1,
    unidad: 'mg' as const,
    horarios: '["08:00"]',
    notas: null,
    repeticion: 'diaria' as const,
    diasSemana: null,
    inicio: null,
    termino: null,
    stock: 10,
    porToma: 1,
    stockDesde: '2026-12-09T10:00:00',
    updatedAt: '2026-12-09T10:00:00',
  };
  await actualizarPastilla(base, 'p1', cambios);
  expect(await listarHorarios(base)).toEqual([]);

  await actualizarPastilla(base, 'p1', {
    ...cambios,
    horarios: '["20:00"]',
    updatedAt: '2026-12-10T10:00:00',
  });
  await actualizarPastilla(base, 'p1', {
    ...cambios,
    horarios: '["21:00"]',
    updatedAt: '2026-12-11T10:00:00',
  });
  const historial = await listarHorarios(base);
  expect(historial.map((h) => [h.desde, h.horarios])).toEqual([
    ['2026-12-08T09:00:00', '["08:00"]'],
    ['2026-12-10T10:00:00', '["20:00"]'],
    ['2026-12-11T10:00:00', '["21:00"]'],
  ]);
});
