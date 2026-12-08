import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { FormularioPastilla } from '@/features/pastillas/FormularioPastilla';
import { ListaPastillas } from '@/features/pastillas/ListaPastillas';
import { borradorVacio } from '@/features/pastillas/logica';
import { colors, layout, space } from '@/theme';

/** Catálogo de pastillas con datos de ejemplo, sin base de datos. */
export default function CatalogoPastillas() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + layout.screenPadding },
      ]}
    >
      <Text variant="screenTitle">Pastillas</Text>

      <Text variant="section">Lista</Text>
      <ListaPastillas
        filas={[
          {
            id: '1',
            titulo: 'Fludrocortisona · 0,1 mg',
            detalle: '08:00 · 20:00',
          },
          { id: '2', titulo: 'Ibuprofeno · 400 mg', detalle: '14:00' },
        ]}
        onElegir={() => {}}
      />
      <ListaPastillas filas={[]} onElegir={() => {}} />

      <Text variant="section">Formulario vacío</Text>
      <FormularioPastilla inicial={borradorVacio()} onGuardar={() => {}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: layout.screenPadding,
    gap: space.lg,
  },
});
