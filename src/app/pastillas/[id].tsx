import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Alert, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { useToast } from '@/components/Toast';
import { FormularioPastilla } from '@/features/pastillas/FormularioPastilla';
import {
  borradorVacio,
  dePastilla,
  type BorradorPastilla,
} from '@/features/pastillas/logica';
import { useDetallePastilla } from '@/features/pastillas/useDetallePastilla';
import { colors, sizes } from '@/theme';

export default function DetallePastilla() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pastilla, quedan, guardar, borrar } = useDetallePastilla(id);
  const mostrar = useToast();
  const nueva = pastilla === null && id === 'nueva';

  const onGuardar = async (borrador: BorradorPastilla) => {
    try {
      await guardar(borrador);
      mostrar({ message: 'Pastilla guardada' });
      router.back();
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
    }
  };

  const onBorrar = () =>
    Alert.alert('¿Eliminar esta pastilla?', 'Saldrá de la lista.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await borrar();
            mostrar({ message: 'Pastilla eliminada' });
            router.back();
          } catch {
            mostrar({ message: 'No se pudo eliminar. Intenta de nuevo.' });
          }
        },
      },
    ]);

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
      <Text variant="screenTitle">{nueva ? 'Nueva pastilla' : 'Pastilla'}</Text>
      {pastilla === null && !nueva && (
        <Text color="inkSoft">No encontramos esta pastilla.</Text>
      )}
      {(nueva || pastilla) && (
        <FormularioPastilla
          key={pastilla?.id ?? 'nueva'}
          inicial={pastilla ? dePastilla(pastilla, quedan) : borradorVacio()}
          onGuardar={onGuardar}
          onBorrar={nueva ? undefined : onBorrar}
        />
      )}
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
