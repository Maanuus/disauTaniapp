import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { layout, space } from '@/theme';

export type FilaPastilla = { id: string; titulo: string; detalle: string };

/** Tarjeta con una fila por pastilla; tocar una abre su formulario. */
export function ListaPastillas({
  filas,
  onElegir,
}: {
  filas: FilaPastilla[];
  onElegir: (id: string) => void;
}) {
  if (filas.length === 0) {
    return <Text color="inkSoft">Aún no hay pastillas agregadas.</Text>;
  }
  return (
    <View style={styles.lista}>
      <ListCard>
        {filas.map((fila) => (
          <Touch
            key={fila.id}
            accessibilityRole="button"
            onPress={() => onElegir(fila.id)}
            style={styles.fila}
          >
            <View style={styles.texto}>
              <Text variant="value">{fila.titulo}</Text>
              <Text variant="label" color="inkSoft">
                {fila.detalle}
              </Text>
            </View>
          </Touch>
        ))}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { marginTop: layout.sectionGap - layout.blockGap },
  fila: { flex: 1 },
  texto: { flex: 1, gap: space.xs },
});
