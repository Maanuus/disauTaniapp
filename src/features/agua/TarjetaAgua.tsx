import { Droplet } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { colors, layout, sizes, space } from '@/theme';

import { ML_POR_VASO, textoAgua } from './logica';
import { OtraCantidad } from './OtraCantidad';

/** Bloque de Hoy: total de agua del día y sumar un vaso u otra cantidad. */
export function TarjetaAgua({
  totalMl,
  alSumar,
}: {
  totalMl: number;
  alSumar: (ml: number) => void;
}) {
  const [abierta, setAbierta] = useState(false);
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
            onPress={() => alSumar(ML_POR_VASO)}
          />
        </>
        {abierta && (
          <OtraCantidad
            alElegir={(ml) => {
              alSumar(ml);
              setAbierta(false);
            }}
          />
        )}
        <Button
          label={abierta ? 'Cancelar' : 'Otra cantidad'}
          accessibilityLabel={
            abierta ? 'Cancelar otra cantidad' : 'Otra cantidad de agua'
          }
          variant="link"
          onPress={() => setAbierta(!abierta)}
        />
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: space.md, marginTop: layout.sectionGap - layout.blockGap },
  total: { flex: 1 },
});
