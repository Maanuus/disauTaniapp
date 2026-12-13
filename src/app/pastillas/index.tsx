import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { ListaPastillas } from '@/features/pastillas/ListaPastillas';
import { textoHorarios, textoRepeticion } from '@/features/pastillas/logica';
import { PASTILLA_NUEVA } from '@/features/pastillas/useDetallePastilla';
import { usePastillas } from '@/features/pastillas/usePastillas';
import { colors, sizes } from '@/theme';

export default function Pastillas() {
  const pastillas = usePastillas();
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
      <Text variant="screenTitle">Mis pastillas</Text>
      {pastillas && (
        <ListaPastillas
          filas={pastillas.map((p) => ({
            id: p.id,
            titulo: `${p.nombre} · ${String(p.dosis).replace('.', ',')} ${p.unidad}`,
            detalle: `${textoRepeticion(p)} · ${textoHorarios(JSON.parse(p.horarios))}`,
          }))}
          onElegir={(id) =>
            router.push({ pathname: '/pastillas/[id]', params: { id } })
          }
        />
      )}
      <Button
        label="Agregar pastilla"
        onPress={() =>
          router.push({
            pathname: '/pastillas/[id]',
            params: { id: PASTILLA_NUEVA },
          })
        }
      />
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
