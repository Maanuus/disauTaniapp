import { Droplet } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { colors, layout, sizes, space } from '@/theme';

import { ML_POR_VASO, textoAgua } from './logica';

/** Bloque de Hoy: total de agua del día y un botón para sumar un vaso. */
export function TarjetaAgua({
  totalMl,
  alSumar,
}: {
  totalMl: number;
  alSumar: () => void;
}) {
  return (
    <View style={styles.bloque}>
      <Text variant="section">Agua</Text>
      <ListCard>
        <>
          <Droplet
            size={sizes.icon}
            strokeWidth={sizes.iconStroke}
            color={colors.teal}
          />
          <Text variant="value" style={styles.total}>
            {textoAgua(totalMl)}
          </Text>
          <Button
            label={`+${ML_POR_VASO}`}
            accessibilityLabel={`Sumar ${ML_POR_VASO} mililitros de agua`}
            onPress={alSumar}
          />
        </>
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: space.md, marginTop: layout.sectionGap - layout.blockGap },
  total: { flex: 1 },
});
