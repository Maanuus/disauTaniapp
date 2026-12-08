import { planFusion } from './fusionCopia';

const fila = (id: string, updatedAt: string) => ({ id, updatedAt, nota: id });

test('inserta lo que el teléfono no tiene', () => {
  const plan = planFusion([], [fila('a', '2026-12-01T09:00:00')]);
  expect(plan.insertar.map((f) => f.id)).toEqual(['a']);
  expect(plan.actualizar).toEqual([]);
});

test('no toca un registro local más nuevo que la copia', () => {
  const plan = planFusion(
    [fila('a', '2026-12-10T09:00:00')],
    [fila('a', '2026-12-01T09:00:00')],
  );
  expect(plan).toEqual({ insertar: [], actualizar: [] });
});

test('actualiza solo si la copia es más reciente', () => {
  const plan = planFusion(
    [fila('a', '2026-12-01T09:00:00')],
    [fila('a', '2026-12-05T09:00:00')],
  );
  expect(plan.actualizar.map((f) => f.id)).toEqual(['a']);
});

test('nunca marca para borrar: los locales que no están en la copia se conservan', () => {
  const plan = planFusion([fila('solo-local', '2026-12-10T09:00:00')], []);
  expect(plan).toEqual({ insertar: [], actualizar: [] });
});
