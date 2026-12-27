import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { colors, corner, radius, sizes, space, type } from '@/theme';

import { CANTIDADES, leerMl, MAX_ML } from './logica';

/** Cantidades a un toque, o los ml exactos. */
export function OtraCantidad({ alElegir }: { alElegir: (ml: number) => void }) {
  const [texto, setTexto] = useState('');
  const [intento, setIntento] = useState(false);
  const { fontScale } = useWindowDimensions();
  const ml = leerMl(texto);

  const sumar = () => {
    if (ml === null) setIntento(true);
    else alElegir(ml);
  };

  return (
    <View style={styles.opciones}>
      <View style={styles.fila}>
        {CANTIDADES.map((cantidad) => (
          <Button
            key={cantidad}
            label={`+${cantidad}`}
            accessibilityLabel={`Sumar ${cantidad} mililitros de agua`}
            onPress={() => alElegir(cantidad)}
            style={styles.cantidad}
          />
        ))}
      </View>
      <View style={styles.fila}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={sumar}
          submitBehavior="submit"
          keyboardType="number-pad"
          accessibilityLabel="Cantidad exacta, mililitros"
          style={[
            type.value,
            corner,
            styles.numero,
            // El ancho crece con la letra del sistema.
            { width: sizes.numberField * Math.max(1, fontScale) },
          ]}
        />
        <Text variant="label">ml</Text>
        <Button
          label="Sumar"
          accessibilityLabel="Sumar la cantidad escrita"
          onPress={sumar}
        />
        {/* Al lado y no debajo: ahí lo taparía el teclado. */}
        {intento && ml === null && (
          <Text
            variant="label"
            color="warningInk"
            accessibilityLiveRegion="polite"
          >
            {`Entre 1 y ${MAX_ML}`}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  opciones: { flex: 1, gap: space.md },
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
  },
  // Dos por línea, para que ninguna quede sola.
  cantidad: { flexGrow: 1, flexBasis: '40%' },
  numero: {
    minHeight: sizes.touchMin,
    paddingHorizontal: space.sm,
    textAlign: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.button,
    color: colors.ink,
  },
});
