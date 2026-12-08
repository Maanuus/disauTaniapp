import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Alert, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { useToast } from '@/components/Toast';
import { deEpisodio } from '@/features/episodios/detalle';
import { FormularioDetalle } from '@/features/episodios/FormularioDetalle';
import { useDetalleEpisodio } from '@/features/episodios/useDetalleEpisodio';
import { colors, sizes } from '@/theme';

export default function DetalleEpisodio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { episodio, guardar, borrar } = useDetalleEpisodio(id);
  const mostrar = useToast();

  const onGuardar = async (detalle: Parameters<typeof guardar>[0]) => {
    try {
      await guardar(detalle);
      mostrar({ message: 'Detalles guardados' });
      router.back();
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
    }
  };

  const onBorrar = () =>
    Alert.alert('¿Borrar este episodio?', 'Saldrá de la lista.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          try {
            await borrar();
            mostrar({ message: 'Episodio borrado' });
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
      <Text variant="screenTitle">Episodio</Text>
      {episodio === null && (
        <Text color="inkSoft">No encontramos este episodio.</Text>
      )}
      {episodio && (
        <FormularioDetalle
          key={episodio.id}
          inicial={deEpisodio(episodio)}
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
