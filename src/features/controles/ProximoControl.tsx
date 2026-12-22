import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { layout, space } from '@/theme';

import type { Control } from './esquema';
import { TarjetaControles } from './ListaControles';
import { proximoCercano } from './logica';

/** Bloque de Hoy: el próximo control, solo cuando falta una semana o menos. */
export function ProximoControl({
  controles,
  ahora,
}: {
  controles: Control[];
  ahora: Date;
}) {
  const control = proximoCercano(controles, ahora);
  if (!control) return null;
  return (
    <View style={styles.bloque}>
      <Text variant="section">Próximo control</Text>
      <TarjetaControles controles={[control]} ahora={ahora} />
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: space.md, marginTop: layout.sectionGap - layout.blockGap },
});
