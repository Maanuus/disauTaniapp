import { Check } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, radius, sizes, space, type ColorToken } from '@/theme';

type Variant = 'soft' | 'urgent' | 'link';

type Props = {
  label: string;
  onPress: () => void;
  /** soft: acción normal · urgent: algo atrasado · link: enlace subrayado. */
  variant?: Variant;
  /** Para ajustar el layout (márgenes, flex), nunca la identidad. */
  style?: StyleProp<ViewStyle>;
  /** Cuando el texto solo no se entiende leído en voz alta. */
  accessibilityLabel?: string;
};

const look: Record<Variant, { bg?: ColorToken; fg: ColorToken }> = {
  soft: { bg: 'mint', fg: 'ink' },
  urgent: { bg: 'warning', fg: 'warningInk' },
  link: { fg: 'alertInk' },
};

/** Botón de acción a un toque. Zona táctil mínima de 48 × 48. */
export function Button({
  label,
  onPress,
  variant = 'soft',
  style,
  accessibilityLabel,
}: Props) {
  const { bg, fg } = look[variant];
  return (
    <Touch
      accessibilityRole={variant === 'link' ? 'link' : 'button'}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        styles.base,
        bg && [styles.filled, corner, { backgroundColor: colors[bg] }],
        style,
      ]}
    >
      <Text
        variant="value"
        color={fg}
        style={variant === 'link' && styles.underline}
      >
        {label}
      </Text>
    </Touch>
  );
}

/** Resultado de una acción ya hecha: ✓ y texto, sin botón. */
export function DoneLabel({ label }: { label: string }) {
  return (
    <View style={styles.done}>
      <Check
        size={sizes.icon}
        strokeWidth={sizes.iconStroke}
        color={colors.teal}
      />
      <Text variant="value" color="teal">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchMin,
    minWidth: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { paddingHorizontal: space.xl, borderRadius: radius.button },
  underline: { textDecorationLine: 'underline' },
  done: {
    minHeight: sizes.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
});
