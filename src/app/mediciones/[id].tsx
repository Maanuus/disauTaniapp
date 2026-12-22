import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Alert, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { useToast } from '@/components/Toast';
import { deMedicion } from '@/features/mediciones/logica';
import { FormularioMedicion } from '@/features/mediciones/FormularioMedicion';
import { useDetalleMedicion } from '@/features/mediciones/useDetalleMedicion';
import { colors, sizes } from '@/theme';

export default function DetalleMedicion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { medicion, guardar, borrar } = useDetalleMedicion(id);
  const mostrar = useToast();

  const onGuardar = async (borrador: Parameters<typeof guardar>[0]) => {
    try {
      await guardar(borrador);
      mostrar({ message: 'Medición guardada' });
      router.back();
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
    }
  };

  const onBorrar = () =>
    Alert.alert('¿Borrar esta medición?', 'Saldrá de la lista.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          try {
            await borrar();
            mostrar({ message: 'Medición borrada' });
            router.back();
          } catch {
            mostrar({ message: 'No se pudo borrar. Intenta de nuevo.' });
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
      <Text variant="screenTitle">Medición</Text>
      {medicion === null && (
        <Text color="inkSoft">No encontramos esta medición.</Text>
      )}
      {medicion && (
        <FormularioMedicion
          key={medicion.id}
          inicial={deMedicion(medicion)}
          onGuardar={onGuardar}
          onBorrar={onBorrar}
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
