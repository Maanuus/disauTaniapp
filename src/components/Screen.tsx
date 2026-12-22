import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout } from '@/theme';

/**
 * Fondo, scroll y márgenes seguros arriba y abajo (la barra del sistema tapa el
 * borde inferior). Android no achica la ventana al abrir el teclado
 * (edge-to-edge): sin KeyboardAvoidingView tapa el campo que se escribe.
 */
export function Screen({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        // Con el teclado abierto, un botón responde al primer toque.
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + layout.screenPadding,
            paddingBottom: insets.bottom + layout.screenPadding,
          },
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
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
