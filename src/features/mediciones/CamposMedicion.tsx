import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { colors, corner, radius, sizes, space, type } from '@/theme';

import { revisar, type Borrador, type Campo } from './logica';

type Fila = { nombre: string; unidad: string; campos: Campo[] };

export const FILAS: Fila[] = [
  {
    nombre: 'Presión',
    unidad: 'mmHg',
    campos: ['presionAlta', 'presionBaja'],
  },
  { nombre: 'Pulso', unidad: 'lpm', campos: ['pulso'] },
  { nombre: 'Saturación', unidad: '%', campos: ['saturacion'] },
  { nombre: 'Temperatura', unidad: '°C', campos: ['temperatura'] },
  { nombre: 'Peso', unidad: 'kg', campos: ['peso'] },
];

/** Lo que entrega el tensiómetro. */
export const FILAS_TENSIOMETRO = FILAS.slice(0, 2);

const LEIDO: Record<Campo, string> = {
  presionAlta: 'Presión alta',
  presionBaja: 'Presión baja',
  pulso: 'Pulso, latidos por minuto',
  saturacion: 'Saturación, por ciento',
  temperatura: 'Temperatura, grados',
  peso: 'Peso, kilos',
};

type Props = {
  borrador: Borrador;
  alCambiar: (cambio: Partial<Borrador>) => void;
  /** Ya intentó guardar: se muestran todos los mensajes. */
  intento: boolean;
  filas?: Fila[];
};

/** Tarjeta con los números de una medición y sus avisos. */
export function CamposMedicion({
  borrador,
  alCambiar,
  intento,
  filas = FILAS,
}: Props) {
  // Se revisa al salir del campo, no mientras escribe: "7" es el inicio de "72".
  const [revisados, setRevisados] = useState<Campo[]>([]);
  const { fontScale } = useWindowDimensions();
  const { errores, avisos } = revisar(borrador);
  const mensaje = (campo: Campo) =>
    intento || revisados.includes(campo)
      ? (errores[campo] ?? avisos[campo])
      : undefined;

  return (
    <ListCard>
      {filas.map(({ nombre, unidad, campos }) => (
        <View key={nombre} style={styles.medida}>
          <View style={styles.fila}>
            <Text variant="value" style={styles.nombre}>
              {nombre}
            </Text>
            <View style={styles.valores}>
              {campos.map((campo, i) => (
                <View key={campo} style={styles.valores}>
                  {i > 0 && <Text color="inkSoft">/</Text>}
                  <TextInput
                    value={borrador[campo]}
                    onChangeText={(texto) => alCambiar({ [campo]: texto })}
                    onBlur={() => setRevisados((r) => [...r, campo])}
                    keyboardType="decimal-pad"
                    accessibilityLabel={LEIDO[campo]}
                    style={[
                      type.value,
                      corner,
                      styles.numero,
                      // El ancho crece con la letra del sistema.
                      { width: sizes.numberField * Math.max(1, fontScale) },
                    ]}
                  />
                </View>
              ))}
              <Text variant="label" style={styles.unidad}>
                {unidad}
              </Text>
            </View>
          </View>
          {campos.map((campo) => {
            const texto = mensaje(campo);
            return texto ? (
              <Text
                key={campo}
                variant="label"
                color="warningInk"
                accessibilityLiveRegion="polite"
              >
                {texto}
              </Text>
            ) : null;
          })}
        </View>
      ))}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  medida: { flex: 1, gap: space.xs },
  // Con letra grande los campos bajan bajo el nombre.
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
  },
  nombre: { flexGrow: 1 },
  valores: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  unidad: { minWidth: sizes.unit },
  numero: {
    minHeight: sizes.touchMin,
    paddingHorizontal: space.sm,
    textAlign: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.button,
    color: colors.ink,
  },
});
