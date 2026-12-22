import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, space } from '@/theme';
import { formatearFecha } from '@/utils/fechas';

import type { AlertaStock } from './stock';

const textoAlerta = ({ quedan, hasta }: AlertaStock) =>
  `Te quedan ${String(quedan).replace('.', ',')}, ${
    hasta ? `alcanza hasta el ${formatearFecha(hasta)}` : 'no alcanza para hoy'
  }`;

/** Aviso suave en Hoy: tocar una fila abre la pastilla para anotar la caja nueva. */
export function TarjetaStockBajo({
  alertas,
  onElegir,
}: {
  alertas: AlertaStock[];
  onElegir: (id: string) => void;
}) {
  if (alertas.length === 0) return null;
  return (
    <ListCard style={styles.tarjeta}>
      {alertas.map((alerta) => (
        <Touch
          key={alerta.pastillaId}
          accessibilityRole="button"
          onPress={() => onElegir(alerta.pastillaId)}
          style={styles.fila}
        >
          <View style={styles.texto}>
            <Text variant="value" color="warningInk">
              {alerta.nombre}
            </Text>
            <Text variant="label" color="warningInk">
              {textoAlerta(alerta)}
            </Text>
          </View>
        </Touch>
      ))}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: colors.warning },
  fila: { flex: 1 },
  texto: { flex: 1, gap: space.xs },
});
