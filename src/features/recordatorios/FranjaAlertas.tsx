import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, space } from '@/theme';
import { aIsoLocal } from '@/utils/fechas';

import { hayFallaCritica, leerDiagnostico } from './diagnostico';

/** Aviso suave en Hoy, solo si falta un permiso. Lleva a "Revisar mis alertas". */
export function FranjaAlertas() {
  const [falla, setFalla] = useState(false);

  useFocusEffect(
    useCallback(() => {
      leerDiagnostico(aIsoLocal(new Date()))
        .then((d) => setFalla(hayFallaCritica(d, Platform.OS === 'android')))
        .catch(() => setFalla(false));
    }, []),
  );

  if (!falla) return null;
  return (
    <Touch
      accessibilityRole="button"
      onPress={() => router.push('/alertas')}
      style={styles.franja}
    >
      <Text variant="value" color="warningInk">
        Tus recordatorios pueden no llegar. Revisa tus alertas.
      </Text>
    </Touch>
  );
}

const styles = StyleSheet.create({
  franja: {
    backgroundColor: colors.warning,
    padding: space.lg,
    ...corner,
  },
});
