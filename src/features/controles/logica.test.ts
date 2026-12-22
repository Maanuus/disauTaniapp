import {
  BORRADOR_VACIO,
  deControl,
  detalleControl,
  nuevoControl,
  separar,
  tituloControl,
  type Borrador,
} from './logica';

const ahora = new Date(2026, 11, 31, 18, 0);
const crear = (id: string, dia: string, cambios: Partial<Borrador> = {}) =>
  nuevoControl(id, { ...BORRADOR_VACIO, ...cambios, dia }, ahora);

test('separar: el de hoy sigue en próximos aunque su hora ya pasó', () => {
  const lista = [
    crear('lejano', '2027-02-01'),
    crear('ayer', '2026-12-30'),
    crear('hoyTemprano', '2026-12-31', { hora: '09:00' }),
    crear('hoySinHora', '2026-12-31'),
    crear('antiguo', '2026-01-05'),
    crear('manana', '2027-01-01', { hora: '08:00' }),
  ];
  const { proximos, pasados } = separar(lista, ahora);
  expect(proximos.map((c) => c.id)).toEqual([
    'hoySinHora',
    'hoyTemprano',
    'manana',
    'lejano',
  ]);
  expect(pasados.map((c) => c.id)).toEqual(['ayer', 'antiguo']);
});

test('textos de la lista', () => {
  const control = crear('c1', '2027-01-12', {
    hora: '10:30',
    especialista: ' Dra. Rojas ',
    lugar: 'Hospital',
  });
  expect(tituloControl(control)).toBe('Control · Dra. Rojas');
  expect(detalleControl(control, ahora)).toBe(
    'Martes 12/01/2027 · 10:30 · Hospital',
  );
  const receta = crear('c2', '2027-01-01', { tipo: 'receta' });
  expect(tituloControl(receta)).toBe('Renovar receta');
  expect(detalleControl(receta, ahora)).toBe('Mañana'); // cruza el año
  expect(detalleControl(crear('c3', '2026-12-31'), ahora)).toBe('Hoy');
});

test('abrir y guardar sin tocar nada conserva el control', () => {
  const control = crear('c1', '2027-01-12', {
    hora: '10:30',
    preguntas: '¿Subo la sal?\n¿Cuándo vuelvo?',
  });
  expect(control.notas).toBeNull();
  expect(
    nuevoControl('c1', { ...deControl(control), dia: control.dia }, ahora),
  ).toEqual(control);
});
