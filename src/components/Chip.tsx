import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, radius, sizes, space } from '@/theme';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Para ajustar el layout (ancho, márgenes), nunca la identidad. */
  style?: StyleProp<ViewStyle>;
  /** Cuando el texto solo no se entiende leído en voz alta. */
  accessibilityLabel?: string;
};

/** Opción a un toque: menta cuando está elegida. Zona táctil mínima de 48 px. */
export function Chip({
  label,
  selected,
  onPress,
  style,
  accessibilityLabel,
}: Props) {
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.base,
        { backgroundColor: selected ? colors.mint : colors.surface },
        style,
      ]}
    >
      <Text variant="value" color={selected ? 'ink' : 'inkSoft'}>
        {label}
      </Text>
    </Touch>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchMin,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
