import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { PasoTest } from '@/features/mediciones/PasoTest';
import { ResumenTest } from '@/features/mediciones/ResumenTest';
import { useTestDePie } from '@/features/mediciones/useTestDePie';
import { space } from '@/theme';

export default function TestDePie() {
  const test = useTestDePie();
  const terminado = test.estado.fase === 'resumen';
  return (
    <Screen>
      <View style={styles.encabezado}>
        <Text variant="screenTitle" style={styles.titulo}>
          Test de pie
        </Text>
        {/* Arriba para que quede a mano aunque el teclado esté abierto. */}
        {!terminado && (
          <Button
            label="Detener"
            onPress={() =>
              test.tomas.length > 0 ? test.detener() : router.back()
            }
          />
        )}
      </View>
      {terminado ? (
        <>
          <ResumenTest tomas={test.tomas} />
          <Button label="Terminar" onPress={() => router.back()} />
        </>
      ) : (
        <>
          <PantallaEncendida />
          <PasoTest
            estado={test.estado}
            alEscribir={test.escribir}
            alGuardar={test.guardar}
            alSaltar={test.saltar}
            alPararse={test.pararse}
          />
        </>
      )}
    </Screen>
  );
}

/** Aparte, para que la pantalla vuelva a apagarse sola en el resumen. */
function PantallaEncendida() {
  useKeepAwake();
  return null;
}

const styles = StyleSheet.create({
  encabezado: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.md,
  },
  titulo: { flexGrow: 1 },
});
