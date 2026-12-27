import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import type { Control } from '@/features/controles/esquema';
import type { Episodio } from '@/features/episodios/esquema';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import type { Medicion } from '@/features/mediciones/esquema';
import { layout, space } from '@/theme';
import { aIsoLocal, desdeIsoLocal, formatearFecha } from '@/utils/fechas';

import {
  rangoDe,
  resumirEpisodios,
  resumirMediciones,
  ultimoControl,
  type Grupo,
  type Rango,
  type Seleccion,
} from './logica';

export type DatosResumen = {
  episodios: Episodio[];
  mediciones: Medicion[];
  controles: Control[];
};

/** Elegir el rango y ver los números de episodios y mediciones. */
export function VistaResumen({
  episodios,
  mediciones,
  controles,
  ahora,
}: DatosResumen & { ahora: Date }) {
  const [seleccion, setSeleccion] = useState<Seleccion>({ atajo: 30 });
  const rango = rangoDe(seleccion, controles, ahora);
  const resumen = resumirEpisodios(episodios, rango);
  const grupos = resumirMediciones(mediciones, rango);

  const atajos = [
    { atajo: 7, nombre: '7 días' },
    { atajo: 30, nombre: '30 días' },
    { atajo: 90, nombre: '3 meses' },
    ...(ultimoControl(controles, ahora)
      ? [{ atajo: 'control', nombre: 'Desde mi último control' } as const]
      : []),
  ] as const;

  /** Si las fechas quedan al revés, la otra sigue a la recién elegida. */
  const elegir = (extremo: keyof Rango) =>
    abrirSelector('date', desdeIsoLocal(rango[extremo]), ahora, (fecha) => {
      const dia = aIsoLocal(fecha).slice(0, 10);
      const nuevo = { ...rango, [extremo]: dia };
      if (nuevo.desde > nuevo.hasta) nuevo.desde = nuevo.hasta = dia;
      setSeleccion({ atajo: 'fechas', ...nuevo });
    });

  return (
    <>
      <View style={styles.chips}>
        {atajos.map(({ atajo, nombre }) => (
          <Chip
            key={atajo}
            label={nombre}
            selected={seleccion.atajo === atajo}
            onPress={() => setSeleccion({ atajo })}
          />
        ))}
        <Chip
          label="Elegir fechas"
          selected={seleccion.atajo === 'fechas'}
          onPress={() => setSeleccion({ atajo: 'fechas', ...rango })}
        />
      </View>
      {seleccion.atajo === 'fechas' && (
        <View style={styles.chips}>
          <Chip
            label={`Desde ${formatearFecha(rango.desde)}`}
            selected={false}
            onPress={() => elegir('desde')}
          />
          <Chip
            label={`Hasta ${formatearFecha(rango.hasta)}`}
            selected={false}
            onPress={() => elegir('hasta')}
          />
        </View>
      )}
      <Text variant="value">
        Del {formatearFecha(rango.desde)} al {formatearFecha(rango.hasta)}
      </Text>

      <Text variant="section" style={styles.titulo}>
        Episodios
      </Text>
      {resumen.dias === 0 ? (
        <Text color="inkSoft">No hay episodios en estas fechas.</Text>
      ) : (
        <>
          <ListCard>
            <Total
              numero={resumen.desmayos}
              nombre={resumen.desmayos === 1 ? 'desmayo' : 'desmayos'}
            />
            <Total
              numero={resumen.casiDesmayos}
              nombre={
                resumen.casiDesmayos === 1 ? 'casi desmayo' : 'casi desmayos'
              }
            />
            <Text>
              En {resumen.dias} {resumen.dias === 1 ? 'día' : 'días'}
            </Text>
          </ListCard>
          <Tarjeta titulo="Parte del día" lineas={resumen.partes} />
          <Tarjeta titulo="Qué estaba haciendo" lineas={resumen.actividades} />
          <Tarjeta titulo="Síntomas previos" lineas={resumen.sintomas} />
          <Tarjeta
            titulo="Golpe y calor"
            lineas={[resumen.golpe, resumen.calor]}
          />
        </>
      )}

      <Text variant="section" style={styles.titulo}>
        Mediciones
      </Text>
      {grupos.length === 0 ? (
        <Text color="inkSoft">No hay mediciones en estas fechas.</Text>
      ) : (
        grupos.map((grupo: Grupo) => <Tarjeta key={grupo.titulo} {...grupo} />)
      )}

      <Text color="inkSoft" style={styles.titulo}>
        Esta app no reemplaza la atención médica.
      </Text>
    </>
  );
}

function Total({ numero, nombre }: { numero: number; nombre: string }) {
  return (
    <View accessible style={styles.total}>
      <Text variant="screenTitle">{numero}</Text>
      <Text variant="value">{nombre}</Text>
    </View>
  );
}

/** Título y una línea por dato; sin líneas, "Sin detalle". */
function Tarjeta({ titulo, lineas }: Grupo) {
  return (
    <ListCard>
      <View style={styles.tarjeta}>
        <Text variant="value">{titulo}</Text>
        {lineas.length === 0 && <Text color="inkSoft">Sin detalle</Text>}
        {lineas.map((texto, i) => (
          <Text key={i}>{texto}</Text>
        ))}
      </View>
    </ListCard>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  titulo: { marginTop: layout.sectionGap - layout.blockGap },
  total: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: space.sm,
  },
  tarjeta: { flex: 1, gap: space.xs },
});
