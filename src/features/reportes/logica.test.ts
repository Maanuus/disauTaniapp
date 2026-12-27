import { BORRADOR_VACIO, nuevoControl } from '@/features/controles/logica';
import type { TipoControl } from '@/features/controles/esquema';
import type { Episodio } from '@/features/episodios/esquema';
import { nuevoEpisodio } from '@/features/episodios/logica';
import {
  BORRADOR_VACIO as MEDICION_VACIA,
  nuevaMedicion,
} from '@/features/mediciones/logica';

import {
  rangoDe,
  resumirEpisodios,
  resumirMediciones,
  ultimoControl,
} from './logica';

const AHORA = new Date(2026, 11, 22, 14, 32);
const RANGO = { desde: '2026-12-01', hasta: '2026-12-22' };

const control = (tipo: TipoControl, dia: string) =>
  nuevoControl(dia + tipo, { ...BORRADOR_VACIO, tipo, dia }, AHORA);

describe('rango', () => {
  it('cuenta los días incluyendo hoy', () => {
    expect(rangoDe({ atajo: 7 }, [], AHORA)).toEqual({
      desde: '2026-12-16',
      hasta: '2026-12-22',
    });
    expect(rangoDe({ atajo: 30 }, [], AHORA).desde).toBe('2026-11-23');
    expect(rangoDe({ atajo: 90 }, [], AHORA).desde).toBe('2026-09-24');
  });

  it('toma el último control pasado, no exámenes ni futuros ni el de hoy', () => {
    const controles = [
      control('control', '2026-10-05'),
      control('control', '2026-11-10'),
      control('examen', '2026-12-01'),
      control('control', '2026-12-22'),
      control('control', '2027-01-12'),
    ];
    expect(ultimoControl(controles, AHORA)).toBe('2026-11-10');
    expect(rangoDe({ atajo: 'control' }, controles, AHORA).desde).toBe(
      '2026-11-10',
    );
    expect(ultimoControl([control('receta', '2026-12-01')], AHORA)).toBeNull();
  });
});

const episodio = (
  id: string,
  fecha: Date,
  detalle: Partial<Episodio> = {},
  tipo: 'desmayo' | 'casiDesmayo' = 'desmayo',
) => ({ ...(nuevoEpisodio(tipo, id, fecha) as Episodio), ...detalle });

describe('episodios', () => {
  it('cuenta por tipo, día, parte del día y sobre los que tienen detalle', () => {
    const resumen = resumirEpisodios(
      [
        episodio('1', new Date(2026, 11, 1, 0, 0), {
          actividad: 'dePie',
          golpe: true,
          sintomas: '["mareo","sudor"]',
        }),
        episodio(
          '2',
          new Date(2026, 11, 1, 12, 0),
          { actividad: 'dePie', golpe: false, sintomas: '["mareo"]' },
          'casiDesmayo',
        ),
        episodio('3', new Date(2026, 11, 22, 23, 59), { actividad: 'ducha' }),
        episodio('4', new Date(2026, 10, 30, 23, 59)), // fuera del rango
      ],
      RANGO,
    );
    expect(resumen).toEqual({
      desmayos: 2,
      casiDesmayos: 1,
      dias: 2,
      partes: [
        'Madrugada (00 a 06): 1',
        'Mañana (06 a 12): 0',
        'Tarde (12 a 20): 1',
        'Noche (20 a 00): 1',
      ],
      actividades: ['De pie: 2 de 3 con detalle', 'Ducha: 1 de 3 con detalle'],
      sintomas: ['Mareo: 2 de 2 con detalle', 'Sudor: 1 de 2 con detalle'],
      golpe: 'Con golpe: 1 de 2 con detalle',
      calor: 'Con calor: sin detalle',
    });
  });
});

describe('mediciones', () => {
  const medicion = (id: string, datos: Partial<typeof MEDICION_VACIA>) =>
    nuevaMedicion(id, { ...MEDICION_VACIA, ...datos }, AHORA);

  it('separa por posición y junta el resto', () => {
    const grupos = resumirMediciones(
      [
        medicion('1', {
          presionAlta: '100',
          presionBaja: '60',
          pulso: '70',
          posicion: 'acostada',
        }),
        medicion('2', { pulso: '75', posicion: 'acostada' }),
        medicion('3', { pulso: '110' }),
        medicion('4', { temperatura: '36,5' }),
        medicion('5', { temperatura: '37' }),
      ],
      RANGO,
    );
    expect(grupos).toEqual([
      {
        titulo: 'Acostada',
        lineas: [
          'Presión en mmHg (1 medición)',
          'Alta: promedio 100, mín. 100, máx. 100',
          'Baja: promedio 60, mín. 60, máx. 60',
          'Pulso en lpm (2 mediciones)',
          'Pulso: promedio 73, mín. 70, máx. 75',
        ],
      },
      {
        titulo: 'Sin posición',
        lineas: [
          'Pulso en lpm (1 medición)',
          'Pulso: promedio 110, mín. 110, máx. 110',
        ],
      },
      {
        titulo: 'Temperatura',
        lineas: [
          'En °C (2 mediciones)',
          'Valores: promedio 36,8, mín. 36,5, máx. 37',
        ],
      },
    ]);
  });

  it('sin datos en el rango no hay grupos', () => {
    expect(
      resumirMediciones([medicion('1', { pulso: '70' })], {
        desde: '2026-01-01',
        hasta: '2026-01-31',
      }),
    ).toEqual([]);
  });
});
