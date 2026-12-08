import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { layout, space } from '@/theme';

import type { DiaDeEpisodios } from './logica';

/** Una tarjeta por día, con su título encima. */
export function ListaEpisodios({ dias }: { dias: DiaDeEpisodios[] }) {
  if (dias.length === 0) {
    return <Text color="inkSoft">Aún no hay episodios registrados.</Text>;
  }
  return (
    <>
      {dias.map((dia) => (
        <View key={dia.dia} style={styles.dia}>
          <Text variant="section">{dia.titulo}</Text>
          <ListCard>
            {dia.filas.map((fila) => (
              <Text key={fila.id} variant="value" style={styles.fila}>
                {fila.texto}
              </Text>
            ))}
          </ListCard>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  dia: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  fila: { flex: 1 },
});
