import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Alert, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useToast } from '@/components/Toast';
import { Touch } from '@/components/Touch';
import { FormularioControl } from '@/features/controles/FormularioControl';
import { BORRADOR_VACIO, deControl } from '@/features/controles/logica';
import {
  NUEVO,
  useDetalleControl,
} from '@/features/controles/useDetalleControl';
import { colors, sizes } from '@/theme';

export default function DetalleControl() {
  // `dia` llega al agregar desde un día del calendario.
  const { id, dia } = useLocalSearchParams<{ id: string; dia?: string }>();
  const { control, guardar, borrar } = useDetalleControl(id);
  const mostrar = useToast();
  const nuevo = id === NUEVO;

  const onGuardar = async (borrador: Parameters<typeof guardar>[0]) => {
    try {
      const conAvisos = await guardar(borrador);
      mostrar({
        message: conAvisos
          ? 'Control guardado'
          : 'Control guardado, pero sin avisos. Revisa tus alertas.',
      });
      router.back();
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
    }
  };

  const onBorrar = () =>
    Alert.alert('¿Borrar este control?', 'Saldrá del calendario.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          try {
            await borrar();
            mostrar({ message: 'Control borrado' });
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
      <Text variant="screenTitle">{nuevo ? 'Nuevo control' : 'Control'}</Text>
      {control === null && (
        <Text color="inkSoft">No encontramos este control.</Text>
      )}
      {(nuevo || control) && (
        <FormularioControl
          key={id}
          inicial={
            control
              ? deControl(control)
              : { ...BORRADOR_VACIO, dia: dia ?? null }
          }
          onGuardar={onGuardar}
          onBorrar={nuevo ? undefined : onBorrar}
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
