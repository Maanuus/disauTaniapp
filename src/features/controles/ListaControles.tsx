import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { layout, space } from '@/theme';

import type { Control } from './esquema';
import { detalleControl, separar, tituloControl } from './logica';

type Props = { controles: Control[]; ahora: Date };

/** Próximos y, debajo, pasados; tocar uno lo abre para editarlo. */
export function ListaControles({ controles, ahora }: Props) {
  const { proximos, pasados } = separar(controles, ahora);
  return (
    <>
      <Seccion titulo="Próximos">
        {proximos.length > 0 ? (
          <TarjetaControles controles={proximos} ahora={ahora} />
        ) : (
          <Text color="inkSoft">No tienes controles próximos.</Text>
        )}
      </Seccion>
      {pasados.length > 0 && (
        <Seccion titulo="Pasados">
          <TarjetaControles controles={pasados} ahora={ahora} />
        </Seccion>
      )}
    </>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <Text variant="section">{titulo}</Text>
      {children}
    </View>
  );
}

/** Controles en una tarjeta; tocar uno lo abre. */
export function TarjetaControles({ controles, ahora }: Props) {
  return (
    <ListCard>
      {controles.map((control) => (
        <Touch
          key={control.id}
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: '/controles/[id]',
              params: { id: control.id },
            })
          }
          style={styles.fila}
        >
          <Text variant="value">{tituloControl(control)}</Text>
          <Text variant="label">{detalleControl(control, ahora)}</Text>
        </Touch>
      ))}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  seccion: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  fila: { flex: 1, gap: space.xs },
});
