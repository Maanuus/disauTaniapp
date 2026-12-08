import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout } from '@/theme';

type Props = {
  children: React.ReactNode;
  /** Con scroll por defecto; sin él, el contenido llena la pantalla. */
  scroll?: boolean;
};

/** Fondo, padding de pantalla y margen superior seguro. */
export function Screen({ children, scroll = true }: Props) {
  const insets = useSafeAreaInsets();
  const padding = { paddingTop: insets.top + layout.screenPadding };
  if (!scroll) {
    return (
      <View style={[styles.screen, styles.content, padding]}>{children}</View>
    );
  }
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, padding]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: layout.screenPadding,
    gap: layout.blockGap,
  },
});
