import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, sizes } from '@/theme';

export default function Ajustes() {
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
      <Text variant="screenTitle">Ajustes</Text>
      <Text color="inkSoft">Aquí irán la política, el aviso médico y más.</Text>
      <Button
        label="Revisar mis alertas"
        variant="link"
        onPress={() => router.push('/alertas')}
      />
      <Button
        label="Copia de seguridad"
        variant="link"
        onPress={() => router.push('/copia')}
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
