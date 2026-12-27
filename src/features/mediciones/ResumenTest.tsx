import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { space } from '@/theme';

import type { Medicion } from './esquema';
import { textoMedicion } from './logica';
import { cambioPulso } from './testDePie';

/** Las tomas del test y cuánto cambió el pulso, sin interpretarlo. */
export function ResumenTest({ tomas }: { tomas: Medicion[] }) {
  if (tomas.length === 0) {
    return <Text color="inkSoft">No se anotó ninguna medición.</Text>;
  }
  const acostada = tomas.find((toma) => toma.posicion === 'acostada');
  return (
    <ListCard>
      {tomas.map((toma) => {
        const cambio =
          toma.posicion === 'dePie' ? cambioPulso(acostada, toma) : null;
        return (
          <View key={toma.id} style={styles.toma}>
            <Text variant="value">{textoMedicion(toma)}</Text>
            {cambio && (
              <Text variant="label">Pulso: {cambio} respecto de acostada</Text>
            )}
          </View>
        );
      })}
    </ListCard>
  );
}

const styles = StyleSheet.create({ toma: { flex: 1, gap: space.xs } });
