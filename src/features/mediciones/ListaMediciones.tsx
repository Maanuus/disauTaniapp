import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { layout, space } from '@/theme';
import { desdeIsoLocal, formatearHora } from '@/utils/fechas';

import { textoMedicion, type DiaDeMediciones } from './logica';

/** Una tarjeta por día; tocar una medición la abre para corregirla. */
export function ListaMediciones({ dias }: { dias: DiaDeMediciones[] }) {
  if (dias.length === 0) {
    return <Text color="inkSoft">Aún no hay mediciones anotadas.</Text>;
  }
  return (
    <>
      {dias.map(({ dia, titulo, mediciones }) => (
        <View key={dia} style={styles.dia}>
          <Text variant="section">{titulo}</Text>
          <ListCard>
            {mediciones.map((medicion) => (
              <Touch
                key={medicion.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/mediciones/[id]',
                    params: { id: medicion.id },
                  })
                }
                style={styles.fila}
              >
                <Text variant="value">
                  {formatearHora(desdeIsoLocal(medicion.ocurridoEn))}
                </Text>
                <Text variant="label">{textoMedicion(medicion)}</Text>
              </Touch>
            ))}
          </ListCard>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  dia: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  fila: { flex: 1, gap: space.xs },
});
