import type { TipoEpisodio } from './esquema';
import {
  agruparPorDia,
  esToqueRepetido,
  mensajeGuardado,
  nuevoEpisodio,
} from './logica';

const hora = new Date(2026, 11, 8, 14, 32, 1);
const ultimo = { id: 'a', tipo: 'desmayo', hora } as const;

test('nuevoEpisodio guarda la hora local y no queda borrado', () => {
  expect(nuevoEpisodio('casiDesmayo', 'x', hora)).toEqual({
    id: 'x',
    tipo: 'casiDesmayo',
    ocurridoEn: '2026-12-08T14:32:01',
    createdAt: '2026-12-08T14:32:01',
    updatedAt: '2026-12-08T14:32:01',
    deletedAt: null,
  });
});

test('mensajeGuardado nombra el tipo y la hora', () => {
  expect(mensajeGuardado('desmayo', hora)).toBe(
    'Desmayo registrado a las 14:32',
  );
  expect(mensajeGuardado('casiDesmayo', hora)).toBe(
    'Casi desmayo registrado a las 14:32',
  );
});

test('esToqueRepetido ignora el mismo tipo dentro de los 10 s', () => {
  const pronto = new Date(hora.getTime() + 9_999);
  expect(esToqueRepetido(ultimo, 'desmayo', pronto)).toBe(true);
});

test('esToqueRepetido deja pasar otro tipo, pasados los 10 s o sin episodio previo', () => {
  const pronto = new Date(hora.getTime() + 1_000);
  const despues = new Date(hora.getTime() + 10_000);
  expect(esToqueRepetido(ultimo, 'casiDesmayo', pronto)).toBe(false);
  expect(esToqueRepetido(ultimo, 'desmayo', despues)).toBe(false);
  expect(esToqueRepetido(null, 'desmayo', pronto)).toBe(false);
});

describe('agruparPorDia', () => {
  const ahora = new Date(2026, 11, 8, 18, 0);
  const crear = (id: string, tipo: TipoEpisodio, hora: Date) =>
    nuevoEpisodio(tipo, id, hora);

  test('agrupa por día con lo más nuevo primero', () => {
    const dias = agruparPorDia(
      [
        crear('a', 'desmayo', new Date(2026, 11, 7, 9, 5)),
        crear('b', 'casiDesmayo', new Date(2026, 11, 8, 8, 0)),
        crear('c', 'desmayo', new Date(2026, 11, 8, 14, 32)),
      ],
      ahora,
    );
    expect(dias).toEqual([
      {
        dia: '2026-12-08',
        titulo: 'Hoy',
        filas: [
          { id: 'c', texto: 'Desmayo · 14:32' },
          { id: 'b', texto: 'Casi desmayo · 08:00' },
        ],
      },
      {
        dia: '2026-12-07',
        titulo: 'Ayer',
        filas: [{ id: 'a', texto: 'Desmayo · 09:05' }],
      },
    ]);
  });

  test('sin episodios no hay días', () => {
    expect(agruparPorDia([], ahora)).toEqual([]);
  });
});
