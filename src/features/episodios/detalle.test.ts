import {
  alternar,
  aCambios,
  conFecha,
  conHora,
  deEpisodio,
  hastaAhora,
  type Detalle,
} from './detalle';
import type { Episodio } from './esquema';
import { nuevoEpisodio } from './logica';

const vacio: Detalle = {
  tipo: 'desmayo',
  ocurridoEn: new Date(2026, 11, 8, 14, 32),
  duracion: null,
  actividad: null,
  sintomas: [],
  calor: null,
  golpe: null,
  regla: null,
  recuperacion: null,
  notas: '',
};

test('un casi desmayo no guarda duración aunque la hayan elegido', () => {
  const cambios = aCambios(
    { ...vacio, tipo: 'casiDesmayo', duracion: 'segundos' },
    new Date(2026, 11, 8, 16, 0),
  );
  expect(cambios.duracion).toBeNull();
});

test('un desmayo sí guarda la duración', () => {
  const cambios = aCambios(
    { ...vacio, duracion: 'segundos' },
    new Date(2026, 11, 8, 16, 0),
  );
  expect(cambios.duracion).toBe('segundos');
});

test('alternar agrega o quita un valor sin tocar la lista original', () => {
  const lista = ['mareo'];
  expect(alternar(lista, 'sudor')).toEqual(['mareo', 'sudor']);
  expect(alternar(lista, 'mareo')).toEqual([]);
  expect(lista).toEqual(['mareo']);
});

test('conFecha cambia el día y conserva la hora', () => {
  const actual = new Date(2026, 11, 8, 14, 32);
  expect(conFecha(actual, new Date(2026, 11, 5, 9, 0))).toEqual(
    new Date(2026, 11, 5, 14, 32),
  );
});

test('conHora cambia la hora y conserva el día', () => {
  const actual = new Date(2026, 11, 8, 14, 32);
  expect(conHora(actual, new Date(2026, 0, 1, 7, 15))).toEqual(
    new Date(2026, 11, 8, 7, 15),
  );
});

test('hastaAhora no deja registrar una hora futura', () => {
  const ahora = new Date(2026, 11, 8, 15, 0);
  expect(hastaAhora(new Date(2026, 11, 8, 16, 0), ahora)).toEqual(ahora);
  const pasada = new Date(2026, 11, 8, 14, 0);
  expect(hastaAhora(pasada, ahora)).toBe(pasada);
});

test('aCambios guarda vacío como null y limpia las notas', () => {
  const cambios = aCambios(
    { ...vacio, notas: '   ' },
    new Date(2026, 11, 8, 16, 0, 5),
  );
  expect(cambios).toMatchObject({
    duracion: null,
    sintomas: null,
    calor: null,
    notas: null,
    updatedAt: '2026-12-08T16:00:05',
  });
});

test('aCambios guarda las notas sin espacios sobrantes y los síntomas en JSON', () => {
  const cambios = aCambios(
    { ...vacio, notas: '  llovía  ', sintomas: ['mareo', 'sudor'] },
    new Date(2026, 11, 8, 16, 0),
  );
  expect(cambios.notas).toBe('llovía');
  expect(cambios.sintomas).toBe('["mareo","sudor"]');
});

test('deEpisodio hace el camino de ida y vuelta con aCambios', () => {
  const episodio: Episodio = {
    ...nuevoEpisodio('desmayo', 'a1', new Date(2026, 11, 8, 14, 32)),
    deletedAt: null,
    actividad: null,
    golpe: null,
    regla: null,
    recuperacion: null,
    duracion: 'segundos',
    sintomas: '["mareo"]',
    calor: true,
    notas: 'de pie en la fila',
  };
  const detalle = deEpisodio(episodio);
  expect(detalle.sintomas).toEqual(['mareo']);
  expect(detalle.ocurridoEn).toEqual(new Date(2026, 11, 8, 14, 32));
  expect(aCambios(detalle, new Date(2026, 11, 8, 14, 33))).toMatchObject({
    duracion: 'segundos',
    sintomas: '["mareo"]',
    calor: true,
    notas: 'de pie en la fila',
  });
});
