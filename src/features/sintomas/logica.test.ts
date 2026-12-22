import { conNivel, nuevaAnotacion, resumen, SIN_ANOTAR } from './logica';

const ahora = new Date(2026, 11, 22, 14, 32, 5);
const despues = new Date(2026, 11, 22, 14, 33, 0);
const enBlanco = nuevaAnotacion('s1', ahora);

test('conNivel marca un síntoma y conserva la hora de la anotación', () => {
  expect(conNivel(enBlanco, 'mareo', 3, despues)).toEqual({
    ...enBlanco,
    mareo: 3,
    updatedAt: '2026-12-22T14:33:00',
  });
});

test('"No" es 0, distinto de sin anotar, y no borra la anotación', () => {
  const marcada = conNivel(enBlanco, 'mareo', 0, despues);
  expect(marcada.mareo).toBe(0);
  expect(marcada.fatiga).toBeNull();
  expect(marcada.deletedAt).toBeNull();
});

test('tocar el mismo nivel desmarca; sin nada marcado queda borrada y revive', () => {
  const marcada = conNivel(enBlanco, 'mareo', 2, ahora);
  const vacia = conNivel(marcada, 'mareo', 2, despues);
  expect(vacia.mareo).toBeNull();
  expect(vacia.deletedAt).toBe('2026-12-22T14:33:00');
  expect(conNivel(vacia, 'fatiga', 1, despues).deletedAt).toBeNull();
});

test.each([
  [
    { mareo: 3, nauseas: 3, fatiga: 1, nieblaMental: 0 } as const,
    'Fuerte: mareo, náuseas. Leve: fatiga',
  ],
  [{ mareo: 0, fatiga: 0 } as const, 'Sin mareo, fatiga'],
  [
    {
      mareo: 0,
      palpitaciones: 0,
      fatiga: 0,
      nieblaMental: 0,
      dolorCabeza: 0,
      nauseas: 0,
    } as const,
    'Sin síntomas',
  ],
])('resumen de %j', (valores, texto) => {
  expect(resumen({ ...SIN_ANOTAR, ...valores })).toBe(texto);
});
