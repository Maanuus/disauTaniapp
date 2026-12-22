import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { conFecha, conHora, hastaAhora } from '@/features/episodios/detalle';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import { colors, corner, radius, space, type } from '@/theme';
import { aIsoLocal, formatearFecha, formatearHora } from '@/utils/fechas';

import { CamposMedicion } from './CamposMedicion';
import { POSICIONES } from './esquema';
import {
  llevaPosicion,
  NOMBRE_POSICION,
  revisar,
  type Borrador,
} from './logica';

type Props = {
  inicial: Borrador;
  onGuardar: (borrador: Borrador) => void;
  onBorrar?: () => void;
};

/** Todo opcional: basta un valor. Los avisos de rango no impiden guardar. */
export function FormularioMedicion({ inicial, onGuardar, onBorrar }: Props) {
  const [borrador, setBorrador] = useState(inicial);
  const [intento, setIntento] = useState(false);
  const cambiar = (cambio: Partial<Borrador>) =>
    setBorrador((previo) => ({ ...previo, ...cambio }));

  const { errores, avisos, vacio } = revisar(borrador);
  const conErrores = Object.keys(errores).length > 0;
  const conAvisos = Object.keys(avisos).length > 0;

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
      <CamposMedicion
        borrador={borrador}
        alCambiar={cambiar}
        intento={intento}
      />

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

      {intento && (vacio || conErrores || conAvisos) && (
        <Text color="alertInk" accessibilityLiveRegion="polite">
          {vacio
            ? 'Anota al menos un valor.'
            : conErrores
              ? 'Corrige los valores marcados para guardar.'
              : 'Revisa lo marcado. Si está bien, toca Guardar otra vez.'}
        </Text>
      )}
      <Button
        label="Guardar"
        onPress={() => {
          // Con un número dudoso, el primer toque muestra el aviso.
          if (vacio || conErrores || (conAvisos && !intento)) setIntento(true);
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
