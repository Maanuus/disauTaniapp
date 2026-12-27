import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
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
          <TarjetaEpisodios filas={dia.filas} />
        </View>
      ))}
    </>
  );
}

/** Episodios en una tarjeta; tocar uno lo abre. */
export function TarjetaEpisodios({
  filas,
}: {
  filas: DiaDeEpisodios['filas'];
}) {
  return (
    <ListCard>
      {filas.map((fila) => (
        <Touch
          key={fila.id}
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: '/episodios/[id]',
              params: { id: fila.id },
            })
          }
          style={styles.fila}
        >
          <Text variant="value">{fila.texto}</Text>
        </Touch>
      ))}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  dia: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  fila: { flex: 1 },
});
