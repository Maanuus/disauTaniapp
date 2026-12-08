import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { ListaEpisodios } from '@/features/episodios/ListaEpisodios';
import { agruparPorDia } from '@/features/episodios/logica';
import { useEpisodios } from '@/features/episodios/useEpisodios';
import { colors, sizes } from '@/theme';

export default function Episodios() {
  const episodios = useEpisodios();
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
      <Text variant="screenTitle">Mis episodios</Text>
      {episodios && (
        <ListaEpisodios dias={agruparPorDia(episodios, new Date())} />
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
