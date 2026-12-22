import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import type { Control } from '@/features/controles/esquema';
import {
  ListaControles,
  TarjetaControles,
} from '@/features/controles/ListaControles';
import { separar } from '@/features/controles/logica';
import type { Episodio } from '@/features/episodios/esquema';
import { TarjetaEpisodios } from '@/features/episodios/ListaEpisodios';
import { agruparPorDia } from '@/features/episodios/logica';
import { diasDelPeriodo } from '@/features/pastillas/adherencia';
import { layout, space } from '@/theme';
import { aIsoLocal, desdeIsoLocal, tituloDia } from '@/utils/fechas';

import { CalendarioMes } from './CalendarioMes';
import { marcasPorDia } from './logica';

type Props = {
  controles: Control[];
  episodios: Pick<Episodio, 'id' | 'tipo' | 'ocurridoEn'>[];
  ahora: Date;
  /** Con un día elegido, el control nuevo parte con esa fecha. */
  alAgregar: (dia: string | null) => void;
};

/** El mes y, debajo, el día elegido; sin día, los próximos y pasados. */
export function VistaCalendario({
  controles,
  episodios,
  ahora,
  alAgregar,
}: Props) {
  const [atras, setAtras] = useState(0);
  const [elegido, setElegido] = useState<string | null>(null);
  const moverMes = (cuanto: number) => {
    setAtras(atras + cuanto);
    setElegido(null);
  };
  return (
    <>
      <CalendarioMes
        dias={diasDelPeriodo('mes', atras, ahora)}
        hoy={aIsoLocal(ahora).slice(0, 10)}
        elegido={elegido}
        marcas={marcasPorDia(controles, episodios)}
        alElegir={(dia) => setElegido(dia === elegido ? null : dia)}
        alAnterior={() => moverMes(1)}
        alSiguiente={() => moverMes(-1)}
      />
      {elegido ? (
        <Dia
          dia={elegido}
          controles={controles}
          episodios={episodios}
          ahora={ahora}
        />
      ) : null}
      <Button label="Agregar control" onPress={() => alAgregar(elegido)} />
      {!elegido && <ListaControles controles={controles} ahora={ahora} />}
    </>
  );
}

function Dia({
  dia,
  controles,
  episodios,
  ahora,
}: Omit<Props, 'alAgregar'> & { dia: string }) {
  const { proximos, pasados } = separar(
    controles.filter((c) => c.dia === dia),
    ahora,
  );
  const delDia = [...proximos, ...pasados];
  const [grupo] = agruparPorDia(
    episodios.filter((e) => e.ocurridoEn.startsWith(dia)),
    ahora,
  );
  return (
    <View style={styles.dia}>
      <Text variant="section" accessibilityLiveRegion="polite">
        {tituloDia(desdeIsoLocal(dia), ahora)}
      </Text>
      {delDia.length > 0 && (
        <TarjetaControles controles={delDia} ahora={ahora} />
      )}
      {grupo && <TarjetaEpisodios filas={grupo.filas} />}
      {delDia.length === 0 && !grupo && (
        <Text color="inkSoft">No hay controles ni episodios este día.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dia: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
});
