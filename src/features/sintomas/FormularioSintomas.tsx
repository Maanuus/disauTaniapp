import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { space } from '@/theme';

import type { Nivel } from './esquema';
import {
  NIVELES,
  NOMBRE_NIVEL,
  NOMBRE_SINTOMA,
  SINTOMAS,
  type Sintoma,
  type Valores,
} from './logica';

type Props = {
  valores: Valores;
  alTocar: (sintoma: Sintoma, nivel: Nivel) => void;
};

/** Los seis síntomas, cada uno con No · Leve · Medio · Fuerte a un toque. */
export function FormularioSintomas({ valores, alTocar }: Props) {
  return (
    <ListCard>
      {SINTOMAS.map((sintoma) => (
        <View key={sintoma} style={styles.sintoma}>
          <Text variant="value">{NOMBRE_SINTOMA[sintoma]}</Text>
          <View style={styles.niveles}>
            {NIVELES.map((nivel) => (
              <Chip
                key={nivel}
                label={NOMBRE_NIVEL[nivel]}
                accessibilityLabel={`${NOMBRE_SINTOMA[sintoma]}: ${NOMBRE_NIVEL[nivel]}`}
                selected={valores[sintoma] === nivel}
                onPress={() => alTocar(sintoma, nivel)}
                style={styles.nivel}
              />
            ))}
          </View>
        </View>
      ))}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  sintoma: { flex: 1, gap: space.sm },
  // Con letra grande las opciones bajan de línea en vez de cortarse.
  niveles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  nivel: { flexGrow: 1, alignItems: 'center', paddingHorizontal: space.sm },
});
