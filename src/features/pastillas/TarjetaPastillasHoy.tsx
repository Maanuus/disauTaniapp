import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { layout, space } from '@/theme';

import type { EstadoRegistro } from './esquema';
import type { EstadoToma, FilaToma } from './logica';

const textoEstado = (fila: FilaToma): string => {
  const horaRegistro = fila.registradaEn?.slice(11, 16);
  switch (fila.estado) {
    case 'tomada':
      return `✓ Tomada ${horaRegistro}`;
    case 'omitida':
      return 'Omitida';
    case 'perdida':
      return `${fila.hora} · Perdida`;
    case 'pendiente':
      return `${fila.hora} · Pendiente`;
  }
};

/** Tarjeta de Hoy: una fila por toma del día. Respondida = atenuada, sin botones. */
export function TarjetaPastillasHoy({
  filas,
  alMarcar,
}: {
  filas: FilaToma[];
  alMarcar: (fila: FilaToma, estado: EstadoRegistro) => void;
}) {
  if (filas.length === 0) return null;
  return (
    <View style={styles.bloque}>
      <Text variant="section">Pastillas de hoy</Text>
      <ListCard>
        {filas.map((fila) => {
          const respondida = fila.tomaId !== null;
          const estado: EstadoToma = fila.estado;
          return (
            <View
              key={`${fila.pastillaId}|${fila.programadaPara}`}
              style={styles.fila}
            >
              <View style={styles.texto}>
                <Text variant="value" color={respondida ? 'inkSoft' : 'ink'}>
                  {fila.nombre} · {fila.dosis}
                </Text>
                <Text
                  variant="label"
                  color={
                    estado === 'tomada'
                      ? 'teal'
                      : estado === 'perdida'
                        ? 'warningInk'
                        : 'inkSoft'
                  }
                >
                  {textoEstado(fila)}
                </Text>
              </View>
              {/* Siempre se ofrece la opción contraria: se puede cambiar Omitida o Tomada. */}
              <View style={styles.acciones}>
                {estado !== 'tomada' && (
                  <Button
                    label="Tomar"
                    onPress={() => alMarcar(fila, 'tomada')}
                  />
                )}
                {estado !== 'omitida' && (
                  <Button
                    label="Omitir"
                    variant="link"
                    onPress={() => alMarcar(fila, 'omitida')}
                  />
                )}
              </View>
            </View>
          );
        })}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: space.md, marginTop: layout.sectionGap - layout.blockGap },
  fila: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  texto: { flex: 1, gap: space.xs },
  acciones: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
