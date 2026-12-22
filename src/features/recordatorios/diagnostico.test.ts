import { hayFallaCritica, proximoAviso } from './diagnostico';

test('elige la toma futura más cercana', () => {
  expect(
    proximoAviso(
      ['2026-12-08T20:00:00', '2026-12-08T08:00:00', '2026-12-09T08:00:00'],
      '2026-12-08T10:00:00',
    ),
  ).toBe('2026-12-08T20:00:00');
});

test('ignora las tomas ya pasadas', () => {
  expect(
    proximoAviso(['2026-12-08T08:00:00'], '2026-12-08T10:00:00'),
  ).toBeNull();
});

test('sin tomas programadas no hay próxima', () => {
  expect(proximoAviso([], '2026-12-08T10:00:00')).toBeNull();
});

const sano = {
  permisoAvisos: true,
  alarmasExactas: true,
  canalCreado: true,
  programados: 2,
  canalControlesCreado: true,
  proximoAviso: null,
};

test('sin permiso de avisos hay falla en cualquier plataforma', () => {
  expect(hayFallaCritica({ ...sano, permisoAvisos: false }, false)).toBe(true);
});

test('sin alarmas exactas hay falla solo en Android', () => {
  const sinAlarmas = { ...sano, alarmasExactas: false };
  expect(hayFallaCritica(sinAlarmas, true)).toBe(true);
  expect(hayFallaCritica(sinAlarmas, false)).toBe(false);
});
