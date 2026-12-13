import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { colors, corner, layout, space, type } from '@/theme';

import { TIPOS_ELECTROLITO } from './esquema';
import { ETIQUETA_TIPO, textoElectrolito } from './logica';
import { useElectrolitos } from './useElectrolitos';

/** Bloque de Hoy: anota cuándo tomó electrolitos y muestra los del día. */
export function RegistroElectrolitos() {
  const { delDia, registrar } = useElectrolitos();
  const [nombre, setNombre] = useState('');
  if (delDia === null) return null;

  return (
    <View style={styles.bloque}>
      <Text variant="section">Electrolitos</Text>
      <TextInput
        value={nombre}
        onChangeText={setNombre}
        placeholder="Nombre o marca (opcional)"
        placeholderTextColor={colors.inkSoft}
        accessibilityLabel="Nombre del electrolito"
        style={[type.body, corner, styles.campo]}
      />
      <View style={styles.botones}>
        {TIPOS_ELECTROLITO.map((tipo) => (
          <Button
            key={tipo}
            label={ETIQUETA_TIPO[tipo]}
            onPress={() => registrar(tipo, nombre)}
          />
        ))}
      </View>
      {delDia.length > 0 && (
        <ListCard>
          {delDia.map((electrolito) => (
            <Text key={electrolito.id} variant="value">
              {textoElectrolito(electrolito)}
            </Text>
          ))}
        </ListCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: space.md, marginTop: layout.sectionGap - layout.blockGap },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  campo: {
    width: '100%',
    backgroundColor: colors.surface,
    minHeight: 48,
    paddingHorizontal: space.md,
    color: colors.ink,
  },
});
