import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { conFecha, conHora, hastaAhora } from '@/features/episodios/detalle';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import { colors, corner, radius, sizes, space, type } from '@/theme';
import { aIsoLocal, formatearFecha, formatearHora } from '@/utils/fechas';

import { POSICIONES } from './esquema';
import {
  llevaPosicion,
  NOMBRE_POSICION,
  revisar,
  type Borrador,
  type Campo,
} from './logica';

const FILAS: { nombre: string; unidad: string; campos: Campo[] }[] = [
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

const LEIDO: Record<Campo, string> = {
  presionAlta: 'Presión alta',
  presionBaja: 'Presión baja',
  pulso: 'Pulso, latidos por minuto',
  saturacion: 'Saturación, por ciento',
  temperatura: 'Temperatura, grados',
  peso: 'Peso, kilos',
};

type Props = {
  inicial: Borrador;
  onGuardar: (borrador: Borrador) => void;
  onBorrar?: () => void;
};

/** Todo opcional: basta un valor. Los avisos de rango no impiden guardar. */
export function FormularioMedicion({ inicial, onGuardar, onBorrar }: Props) {
  const [borrador, setBorrador] = useState(inicial);
  // Se revisa al salir del campo, no mientras escribe: "7" es el inicio de "72".
  const [revisados, setRevisados] = useState<Campo[]>([]);
  const [intento, setIntento] = useState(false);
  const { fontScale } = useWindowDimensions();
  const cambiar = (cambio: Partial<Borrador>) =>
    setBorrador((previo) => ({ ...previo, ...cambio }));

  const { errores, avisos, vacio } = revisar(borrador);
  const conErrores = Object.keys(errores).length > 0;
  const mensaje = (campo: Campo) =>
    intento || revisados.includes(campo)
      ? (errores[campo] ?? avisos[campo])
      : undefined;

  const { ocurridoEn } = borrador;
  const elegir = (modo: 'date' | 'time') => {
    const ahora = new Date();
    const actual = ocurridoEn ?? ahora;
    abrirSelector(modo, actual, ahora, (elegida) =>
      cambiar({
        ocurridoEn: hastaAhora(
          (modo === 'date' ? conFecha : conHora)(actual, elegida),
          ahora,
        ),
      }),
    );
  };

  return (
    <View style={styles.form}>
      <ListCard>
        {FILAS.map(({ nombre, unidad, campos }) => (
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
                      onChangeText={(texto) => cambiar({ [campo]: texto })}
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

      {llevaPosicion(borrador) && (
        <Grupo titulo="Posición (opcional)">
          {POSICIONES.map((posicion) => (
            <Chip
              key={posicion}
              label={NOMBRE_POSICION[posicion]}
              selected={borrador.posicion === posicion}
              onPress={() =>
                cambiar({
                  posicion: borrador.posicion === posicion ? null : posicion,
                })
              }
            />
          ))}
        </Grupo>
      )}

      <Grupo titulo="Cuándo">
        <Chip
          label={ocurridoEn ? formatearFecha(aIsoLocal(ocurridoEn)) : 'Hoy'}
          selected={false}
          onPress={() => elegir('date')}
        />
        <Chip
          label={ocurridoEn ? formatearHora(ocurridoEn) : 'Ahora'}
          selected={false}
          onPress={() => elegir('time')}
        />
      </Grupo>

      <Grupo titulo="Notas">
        <TextInput
          multiline
          value={borrador.notas}
          onChangeText={(notas) => cambiar({ notas })}
          placeholder="Lo que quieras anotar"
          placeholderTextColor={colors.inkSoft}
          accessibilityLabel="Notas"
          style={[type.body, corner, styles.notas]}
        />
      </Grupo>

      {intento && (vacio || conErrores) && (
        <Text color="alertInk" accessibilityLiveRegion="polite">
          {vacio
            ? 'Anota al menos un valor.'
            : 'Corrige los valores marcados para guardar.'}
        </Text>
      )}
      <Button
        label="Guardar"
        onPress={() => {
          if (vacio || conErrores) setIntento(true);
          else onGuardar(borrador);
        }}
      />
      {onBorrar && (
        <Button label="Borrar medición" variant="link" onPress={onBorrar} />
      )}
    </View>
  );
}

function Grupo({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.grupo}>
      <Text variant="section">{titulo}</Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  grupo: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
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
  notas: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    minHeight: 96,
    padding: space.md,
    textAlignVertical: 'top',
    color: colors.ink,
  },
});
