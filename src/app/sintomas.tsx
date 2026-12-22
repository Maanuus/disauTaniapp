import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { FormularioSintomas } from '@/features/sintomas/FormularioSintomas';
import { ListaAnotaciones } from '@/features/sintomas/ListaAnotaciones';
import { SIN_ANOTAR } from '@/features/sintomas/logica';
import { useSintomas } from '@/features/sintomas/useSintomas';
import { colors, sizes, space } from '@/theme';
import { desdeIsoLocal, formatearHora } from '@/utils/fechas';

export default function Sintomas() {
  const { abierta, delDia, abrir, tocar, borrar } = useSintomas();
  const guardada = abierta !== null && abierta.deletedAt === null;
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
      <Text variant="screenTitle">Síntomas</Text>
      <Text accessibilityLiveRegion="polite" color="inkSoft">
        {guardada
          ? `Guardado · ${formatearHora(desdeIsoLocal(abierta.ocurridoEn))}`
          : 'Toca lo que sientes. Se guarda solo.'}
      </Text>
      <FormularioSintomas valores={abierta ?? SIN_ANOTAR} alTocar={tocar} />
      {guardada && (
        <View style={styles.acciones}>
          <Button label="Nueva anotación" onPress={() => abrir(null)} />
          <Button label="Borrar" variant="link" onPress={borrar} />
        </View>
      )}
      <ListaAnotaciones
        anotaciones={delDia.filter((otra) => otra.id !== abierta?.id)}
        alElegir={abrir}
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
  acciones: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
