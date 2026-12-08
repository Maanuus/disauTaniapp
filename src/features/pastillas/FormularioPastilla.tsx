import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import { colors, corner, radius, space, type } from '@/theme';

import {
  aHoraTexto,
  camposInvalidos,
  desdeHoraTexto,
  ordenarHorarios,
  type BorradorPastilla,
  type CampoPastilla,
} from './logica';
import { UNIDADES } from './esquema';

const ETIQUETA_CAMPO: Record<CampoPastilla, string> = {
  nombre: 'nombre',
  dosis: 'dosis',
  unidad: 'unidad',
  horarios: 'al menos un horario',
};

/** Sin tope de hora: los horarios son diarios, no pasados. */
const SIN_TOPE = new Date(2099, 11, 31, 23, 59);

type Props = {
  inicial: BorradorPastilla;
  onGuardar: (borrador: BorradorPastilla) => void;
  onBorrar?: () => void;
};

/** Formulario de una pastilla. Muestra qué falta solo al tocar Guardar. */
export function FormularioPastilla({ inicial, onGuardar, onBorrar }: Props) {
  const [borrador, setBorrador] = useState(inicial);
  const [intentos, setIntentos] = useState(0);
  const cambiar = (cambio: Partial<BorradorPastilla>) =>
    setBorrador((previo) => ({ ...previo, ...cambio }));
  const faltan = camposInvalidos(borrador);

  const agregarHorario = () =>
    abrirSelector('time', new Date(), SIN_TOPE, (elegida) =>
      cambiar({
        horarios: ordenarHorarios([...borrador.horarios, aHoraTexto(elegida)]),
      }),
    );

  const cambiarHorario = (anterior: string) =>
    abrirSelector(
      'time',
      desdeHoraTexto(anterior, new Date()),
      SIN_TOPE,
      (elegida) =>
        cambiar({
          horarios: ordenarHorarios(
            borrador.horarios.map((h) =>
              h === anterior ? aHoraTexto(elegida) : h,
            ),
          ),
        }),
    );

  return (
    <View style={styles.form}>
      <Grupo titulo="Nombre">
        <TextInput
          value={borrador.nombre}
          onChangeText={(nombre) => cambiar({ nombre })}
          placeholder="Ej. Fludrocortisona"
          placeholderTextColor={colors.inkSoft}
          accessibilityLabel="Nombre"
          style={[type.body, corner, styles.campo]}
        />
      </Grupo>

      <Grupo titulo="Dosis">
        <TextInput
          value={borrador.dosis}
          onChangeText={(dosis) => cambiar({ dosis })}
          placeholder="Ej. 0,1"
          placeholderTextColor={colors.inkSoft}
          keyboardType="decimal-pad"
          accessibilityLabel="Dosis"
          style={[type.body, corner, styles.campo]}
        />
        <View style={styles.chips}>
          {UNIDADES.map((unidad) => (
            <Chip
              key={unidad}
              label={unidad}
              selected={borrador.unidad === unidad}
              onPress={() => cambiar({ unidad })}
            />
          ))}
        </View>
      </Grupo>

      <Grupo titulo="Horarios">
        {borrador.horarios.map((hora) => (
          <View key={hora} style={styles.horario}>
            <Chip
              label={hora}
              selected={false}
              onPress={() => cambiarHorario(hora)}
            />
            <Button
              label="Quitar"
              variant="link"
              onPress={() =>
                cambiar({
                  horarios: borrador.horarios.filter((h) => h !== hora),
                })
              }
            />
          </View>
        ))}
        <Button label="Agregar horario" onPress={agregarHorario} />
      </Grupo>

      <Grupo titulo="Notas">
        <TextInput
          multiline
          value={borrador.notas}
          onChangeText={(notas) => cambiar({ notas })}
          placeholder="Por ejemplo, con comida"
          placeholderTextColor={colors.inkSoft}
          accessibilityLabel="Notas"
          style={[type.body, corner, styles.notas]}
        />
      </Grupo>

      {intentos > 0 && faltan.length > 0 && (
        <Text color="alertInk">
          Falta completar: {faltan.map((c) => ETIQUETA_CAMPO[c]).join(', ')}.
        </Text>
      )}

      <Button
        label="Guardar"
        onPress={() => {
          if (faltan.length > 0) {
            setIntentos((n) => n + 1);
            return;
          }
          onGuardar(borrador);
        }}
      />
      {onBorrar && (
        <Button label="Eliminar pastilla" variant="link" onPress={onBorrar} />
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
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  grupo: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  horario: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  campo: {
    width: '100%',
    backgroundColor: colors.surface,
    minHeight: 48,
    paddingHorizontal: space.md,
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
