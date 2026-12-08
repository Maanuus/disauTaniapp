import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { colors, corner, radius, sizes, space, type ColorToken } from '@/theme';

type Variant = 'soft' | 'urgent' | 'link';

type Props = {
  label: string;
  onPress: () => void;
  /** soft: acción normal · urgent: algo atrasado · link: enlace subrayado. */
  variant?: Variant;
};

const look: Record<Variant, { bg?: ColorToken; fg: ColorToken }> = {
  soft: { bg: 'mint', fg: 'ink' },
  urgent: { bg: 'warning', fg: 'warningInk' },
  link: { fg: 'alertInk' },
};

/** Botón de acción a un toque. Zona táctil mínima de 48 × 48. */
export function Button({ label, onPress, variant = 'soft' }: Props) {
  const { bg, fg } = look[variant];
  return (
    <Pressable
      accessibilityRole={variant === 'link' ? 'link' : 'button'}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        bg && [styles.filled, corner, { backgroundColor: colors[bg] }],
        pressed && styles.pressed,
      ]}
    >
      <Text
        variant="value"
        color={fg}
        style={variant === 'link' && styles.underline}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** Resultado de una acción ya hecha: ✓ y texto, sin botón. */
export function DoneLabel({ label }: { label: string }) {
  return (
    <View style={styles.done}>
      <Text variant="value" color="teal">
        ✓ {label}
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
  pressed: { opacity: 0.7 },
  underline: { textDecorationLine: 'underline' },
  done: { minHeight: sizes.touchMin, justifyContent: 'center' },
});
