import { abrirBaseDePrueba } from '@/db/pruebas';

import type { NuevoElectrolito } from './esquema';
import {
  insertarElectrolito,
  listarElectrolitosDelDia,
  quitarElectrolito,
} from './repositorio';

const registro = (id: string, ocurridoEn: string): NuevoElectrolito => ({
  id,
  tipo: 'bebida',
  nombre: 'Suerox',
  ocurridoEn,
  createdAt: ocurridoEn,
  updatedAt: ocurridoEn,
});

test('listarElectrolitosDelDia trae solo ese día, en orden de hora', async () => {
  const base = await abrirBaseDePrueba();
  await insertarElectrolito(base, registro('e2', '2026-12-13T18:00:00'));
  await insertarElectrolito(base, registro('e1', '2026-12-13T09:15:00'));
  await insertarElectrolito(base, registro('e3', '2026-12-14T09:00:00'));

  const delDia = await listarElectrolitosDelDia(base, '2026-12-13');
  expect(delDia.map((e) => e.id)).toEqual(['e1', 'e2']);
});

test('quitarElectrolito borra el registro (Deshacer)', async () => {
  const base = await abrirBaseDePrueba();
  await insertarElectrolito(base, registro('e1', '2026-12-13T09:15:00'));
  await quitarElectrolito(base, 'e1');
  expect(await listarElectrolitosDelDia(base, '2026-12-13')).toEqual([]);
});
