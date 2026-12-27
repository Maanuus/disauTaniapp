import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { FormularioMedicion } from '@/features/mediciones/FormularioMedicion';
import { ListaMediciones } from '@/features/mediciones/ListaMediciones';
import { agruparPorDia, BORRADOR_VACIO } from '@/features/mediciones/logica';
import { useMediciones } from '@/features/mediciones/useMediciones';
import { colors, sizes } from '@/theme';

export default function Mediciones() {
  const { lista, anotar } = useMediciones();
  // Cambiar la clave deja el formulario en blanco después de guardar.
  const [guardadas, setGuardadas] = useState(0);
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
      <Text variant="screenTitle">Mediciones</Text>
      <Text color="inkSoft">Anota solo lo que mediste.</Text>
      <FormularioMedicion
        key={guardadas}
        inicial={BORRADOR_VACIO}
        onGuardar={async (borrador) => {
          if (await anotar(borrador)) setGuardadas((n) => n + 1);
        }}
      />
      {lista && <ListaMediciones dias={agruparPorDia(lista, new Date())} />}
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
