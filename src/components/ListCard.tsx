import { Children } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, corner, radius, sizes, space } from '@/theme';

/** Tarjeta blanca con filas separadas por líneas. */
export function ListCard({ children }: { children: React.ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={[styles.card, corner]}>
      {rows.map((row, i) => (
        <View key={i} style={[styles.row, i > 0 && styles.divider]}>
          {row}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: space.lg,
  },
  row: {
    minHeight: sizes.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
});
