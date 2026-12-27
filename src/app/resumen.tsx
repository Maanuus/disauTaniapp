import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { useResumen } from '@/features/reportes/useResumen';
import { VistaResumen } from '@/features/reportes/VistaResumen';
import { colors, sizes } from '@/theme';

export default function Resumen() {
  const datos = useResumen();
  return (
    <Screen>
      <Touch
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.back}
      >
        <ChevronLeft
          size={sizes.icon}
          strokeWidth={sizes.iconStroke}
          color={colors.teal}
        />
        <Text variant="value" color="teal">
          Volver
        </Text>
      </Touch>
      <Text variant="screenTitle">Resumen para el médico</Text>
      {datos === null && (
        <Text color="inkSoft">
          No se pudieron leer tus datos. Cierra la app y vuelve a abrirla.
        </Text>
      )}
      {datos && <VistaResumen {...datos} ahora={new Date()} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: sizes.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
});
