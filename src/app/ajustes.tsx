import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { colors, sizes } from '@/theme';

export default function Ajustes() {
  return (
    <Screen>
      <Pressable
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
      </Pressable>
      <Text variant="screenTitle">Ajustes</Text>
      <Text color="inkSoft">Aquí irán la política, el aviso médico y más.</Text>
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
