import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { colors, sizes } from '@/theme';

export default function Hoy() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="screenTitle">Hoy</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ajustes"
          onPress={() => router.push('/ajustes')}
          style={styles.settings}
        >
          <Settings
            size={sizes.icon}
            strokeWidth={sizes.iconStroke}
            color={colors.teal}
          />
        </Pressable>
      </View>
      <Text color="inkSoft">Aquí irá el resumen del día.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
