import type { ChevronLeft } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Touch } from '@/components/Touch';
import { colors, sizes } from '@/theme';

type Props = {
  Icono: typeof ChevronLeft;
  etiqueta: string;
  /** Sin función queda apagada: no hay nada más hacia ese lado. */
  onPress?: () => void;
};

/** Flecha para moverse entre semanas o meses. */
export function Flecha({ Icono, etiqueta, onPress }: Props) {
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={styles.flecha}
    >
      <Icono
        size={sizes.icon}
        strokeWidth={sizes.iconStroke}
        color={onPress ? colors.teal : colors.line}
      />
    </Touch>
  );
}

const styles = StyleSheet.create({
  flecha: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
