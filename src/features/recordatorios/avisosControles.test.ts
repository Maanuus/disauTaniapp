import {
  BORRADOR_VACIO,
  nuevoControl,
  type Borrador,
} from '@/features/controles/logica';

import { avisosDeControles, MAXIMO_AVISOS_CONTROLES } from './avisosControles';

const ahora = new Date(2026, 11, 28, 9, 0); // lunes 28 dic, 09:00
const crear = (dia: string, cambios: Partial<Borrador> = {}) =>
  nuevoControl('c1', { ...BORRADOR_VACIO, ...cambios, dia }, ahora);
const horas = (control: ReturnType<typeof crear>, desde = ahora) =>
  avisosDeControles([control], desde).map((a) => a.cuando);

test('avisa a las 10:00 del día anterior y 2 horas antes', () => {
  const control = crear('2027-01-01', {
    hora: '10:30',
    especialista: 'Dra. Rojas',
    lugar: 'Hospital',
    preguntas: '¿Subo la sal?',
    notas: 'Ayunas',
  });
  const detalle = '10:30 · Dra. Rojas · Hospital';
  expect(avisosDeControles([control], ahora)).toEqual([
    {
      controlId: 'c1',
      titulo: 'Mañana tienes un control',
      detalle,
      cuando: '2026-12-31T10:00:00',
    },
    {
      controlId: 'c1',
      titulo: 'Tu control es en 2 horas',
      detalle,
      cuando: '2027-01-01T08:30:00',
    },
  ]);
});

test('sin hora solo avisa el día anterior', () => {
  const [aviso, otro] = avisosDeControles(
    [crear('2026-12-30', { tipo: 'receta' })],
    ahora,
  );
  expect(aviso.cuando).toBe('2026-12-29T10:00:00');
  expect(aviso.titulo).toBe('Mañana toca renovar tu receta');
  expect(aviso.detalle).toBe('Toca para ver los detalles');
  expect(otro).toBeUndefined();
});

test('no programa los avisos que ya pasaron', () => {
  const control = crear('2026-12-29', { hora: '10:30' });
  expect(horas(control, new Date(2026, 11, 28, 15, 0))).toEqual([
    '2026-12-29T08:30:00',
  ]);
  expect(horas(control, new Date(2026, 11, 29, 8, 30))).toEqual([]);
});

test('2 horas antes puede caer el día anterior', () => {
  expect(horas(crear('2026-12-30', { hora: '01:00' }))).toEqual([
    '2026-12-29T10:00:00',
    '2026-12-29T23:00:00',
  ]);
});

test('deja fuera los borrados y los de más allá de la ventana', () => {
  expect(horas({ ...crear('2026-12-30'), deletedAt: 'x' })).toEqual([]);
  expect(horas(crear('2027-01-12'))).toEqual(['2027-01-11T10:00:00']);
  expect(horas(crear('2027-01-13'))).toEqual([]);
});

test('respeta el tope', () => {
  const muchos = Array.from({ length: 30 }, () => crear('2026-12-30'));
  expect(avisosDeControles(muchos, ahora)).toHaveLength(
    MAXIMO_AVISOS_CONTROLES,
  );
});
