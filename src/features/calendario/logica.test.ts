import { lecturaDia, marcasPorDia } from './logica';

test('marcasPorDia junta controles y episodios del mismo día', () => {
  const marcas = marcasPorDia(
    [{ dia: '2026-12-28' }],
    [
      { ocurridoEn: '2026-12-28T00:05:00' },
      { ocurridoEn: '2026-12-28T23:59:00' },
      { ocurridoEn: '2026-12-13T15:31:00' },
    ],
  );
  expect(marcas.get('2026-12-28')).toEqual({ controles: 1, episodios: 2 });
  expect(marcas.get('2026-12-13')).toEqual({ controles: 0, episodios: 1 });
  expect(marcas.get('2026-12-14')).toBeUndefined();
});

test('lecturaDia dice lo que muestran los puntos', () => {
  const hoy = '2026-12-22';
  expect(lecturaDia('2026-12-28', hoy, { controles: 1, episodios: 2 })).toBe(
    'Lunes 28/12: 1 control, 2 episodios',
  );
  expect(lecturaDia(hoy, hoy)).toBe('Martes 22/12, hoy');
});
