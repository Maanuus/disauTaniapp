import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Flecha } from '@/components/Flecha';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { tituloPeriodo } from '@/features/pastillas/adherencia';
import { colors, corner, radius, sizes, space } from '@/theme';
import { desdeIsoLocal, enSemanas, LETRAS_DIAS } from '@/utils/fechas';

import { lecturaDia, type Marcas } from './logica';

type Props = {
  /** Todos los días del mes, en orden. */
  dias: string[];
  hoy: string;
  elegido: string | null;
  marcas: Map<string, Marcas>;
  alElegir: (dia: string) => void;
  alAnterior: () => void;
  alSiguiente: () => void;
};

/** Un mes de lunes a domingo, con puntos en los días que tienen algo. */
export function CalendarioMes({
  dias,
  hoy,
  elegido,
  marcas,
  alElegir,
  alAnterior,
  alSiguiente,
}: Props) {
  return (
    <View style={[styles.tarjeta, corner]}>
      <View style={styles.navegacion}>
        <Flecha
          Icono={ChevronLeft}
          etiqueta="Mes anterior"
          onPress={alAnterior}
        />
        <Text variant="section" accessibilityLiveRegion="polite">
          {tituloPeriodo('mes', dias)}
        </Text>
        <Flecha
          Icono={ChevronRight}
          etiqueta="Mes siguiente"
          onPress={alSiguiente}
        />
      </View>
      <View style={styles.semana}>
        {LETRAS_DIAS.map((letra, i) => (
          <View key={i} style={styles.letra}>
            <Text variant="label">{letra}</Text>
          </View>
        ))}
      </View>
      {enSemanas(dias, desdeIsoLocal(dias[0])).map((semana, i) => (
        <View key={i} style={styles.semana}>
          {semana.map((dia, j) => {
            if (!dia) return <View key={j} style={styles.dia} />;
            const marca = marcas.get(dia);
            return (
              <Touch
                key={dia}
                accessibilityRole="button"
                accessibilityLabel={lecturaDia(dia, hoy, marca)}
                accessibilityState={{ selected: dia === elegido }}
                onPress={() => alElegir(dia)}
                style={[
                  styles.dia,
                  corner,
                  dia === hoy && styles.hoy,
                  dia === elegido && styles.elegido,
                ]}
              >
                <Text variant="label" color="ink">
                  {desdeIsoLocal(dia).getDate()}
                </Text>
                <View style={styles.puntos}>
                  {marca && marca.controles > 0 && <Punto tipo="control" />}
                  {marca && marca.episodios > 0 && <Punto tipo="episodio" />}
                </View>
              </Touch>
            );
          })}
        </View>
      ))}
      <View style={styles.leyenda}>
        <View style={styles.item}>
          <Punto tipo="control" />
          <Text variant="label">Control</Text>
        </View>
        <View style={styles.item}>
          <Punto tipo="episodio" />
          <Text variant="label">Episodio</Text>
        </View>
      </View>
    </View>
  );
}

/** Lleno o hueco: se distinguen por forma, no solo por color. */
function Punto({ tipo }: { tipo: 'control' | 'episodio' }) {
  return <View style={[styles.punto, styles[tipo]]} />;
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space.md,
    gap: space.xs,
  },
  navegacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  semana: { flexDirection: 'row' },
  letra: { flex: 1, alignItems: 'center' },
  dia: {
    flex: 1,
    minHeight: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    borderRadius: radius.button,
    // Siempre presente, para que nada se mueva al marcar hoy.
    borderWidth: 2,
    borderColor: 'transparent',
  },
  hoy: { borderColor: colors.teal },
  elegido: { backgroundColor: colors.mint },
  puntos: { minHeight: sizes.dot, flexDirection: 'row', gap: space.xs },
  punto: { width: sizes.dot, height: sizes.dot, borderRadius: radius.pill },
  control: { backgroundColor: colors.teal },
  episodio: { borderWidth: 2, borderColor: colors.alertInk },
  leyenda: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
    paddingVertical: space.sm,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
