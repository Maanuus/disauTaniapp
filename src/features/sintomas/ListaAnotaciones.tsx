import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { layout, space } from '@/theme';
import { desdeIsoLocal, formatearHora } from '@/utils/fechas';

import type { Anotacion } from './esquema';
import { resumen } from './logica';

type Props = {
  anotaciones: Anotacion[];
  alElegir: (anotacion: Anotacion) => void;
};

/** Las otras anotaciones de hoy; tocar una la abre para corregirla. */
export function ListaAnotaciones({ anotaciones, alElegir }: Props) {
  if (anotaciones.length === 0) return null;
  return (
    <View style={styles.bloque}>
      <Text variant="section">Otras de hoy</Text>
      <ListCard>
        {anotaciones.map((anotacion) => (
          <Touch
            key={anotacion.id}
            accessibilityRole="button"
            accessibilityHint="Abre la anotación para corregirla"
            onPress={() => alElegir(anotacion)}
            style={styles.fila}
          >
            <Text variant="value">
              {formatearHora(desdeIsoLocal(anotacion.ocurridoEn))}
            </Text>
            <Text variant="label">{resumen(anotacion)}</Text>
          </Touch>
        ))}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  fila: { flex: 1, gap: space.xs },
});
