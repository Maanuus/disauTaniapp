import { Link, router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { BotonEpisodio } from '@/features/episodios/BotonEpisodio';
import { useRegistrarEpisodio } from '@/features/episodios/useRegistrarEpisodio';
import { colors, sizes } from '@/theme';

export default function Hoy() {
  const registrar = useRegistrarEpisodio();
  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="screenTitle">Hoy</Text>
        <Link href="/ajustes" asChild>
          <Touch
            accessibilityRole="button"
            accessibilityLabel="Ajustes"
            style={styles.settings}
          >
            <Settings
              size={sizes.icon}
              strokeWidth={sizes.iconStroke}
              color={colors.teal}
            />
          </Touch>
        </Link>
      </View>
      <BotonEpisodio alTocar={registrar} />
      <Button
        label="Ver mis episodios"
        onPress={() => router.push('/episodios')}
        style={styles.verEpisodios}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  verEpisodios: { alignSelf: 'flex-start' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settings: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
