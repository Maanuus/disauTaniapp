import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import { colors, corner, radius, sizes, space, type } from '@/theme';
import {
  aIsoLocal,
  desdeIsoLocal,
  formatearFecha,
  formatearHora,
} from '@/utils/fechas';

import { TIPOS_CONTROL } from './esquema';
import { NOMBRE_TIPO, type Borrador } from './logica';

/** Los controles son a futuro: el selector no lleva tope. */
const SIN_TOPE = new Date(2099, 11, 31, 23, 59);

type Props = {
  inicial: Borrador;
  onGuardar: (borrador: Borrador & { dia: string }) => void;
  onBorrar?: () => void;
};

/** Formulario de un control: solo la fecha es obligatoria. */
export function FormularioControl({ inicial, onGuardar, onBorrar }: Props) {
  const [borrador, setBorrador] = useState(inicial);
  const [intento, setIntento] = useState(false);
  const cambiar = (cambio: Partial<Borrador>) =>
    setBorrador((previo) => ({ ...previo, ...cambio }));
  const { dia, hora } = borrador;

  const elegirDia = () =>
    abrirSelector(
      'date',
      dia ? desdeIsoLocal(dia) : new Date(),
      SIN_TOPE,
      (elegida) => cambiar({ dia: aIsoLocal(elegida).slice(0, 10) }),
    );
  const elegirHora = () =>
    abrirSelector(
      'time',
      // Solo importa la hora; el día es cualquiera.
      hora ? desdeIsoLocal(`2026-01-01T${hora}`) : new Date(),
      SIN_TOPE,
      (elegida) => cambiar({ hora: formatearHora(elegida) }),
    );

  return (
    <View style={styles.form}>
      <Grupo titulo="Qué es">
        {TIPOS_CONTROL.map((tipo) => (
          <Chip
            key={tipo}
            label={NOMBRE_TIPO[tipo]}
            selected={borrador.tipo === tipo}
            onPress={() => cambiar({ tipo })}
          />
        ))}
      </Grupo>

      <Grupo titulo="Cuándo">
        <Chip
          label={dia ? formatearFecha(dia) : 'Elegir fecha'}
          selected={false}
          onPress={elegirDia}
        />
        <Chip
          label={hora ?? 'Agregar hora (opcional)'}
          selected={false}
          onPress={elegirHora}
        />
        {hora && (
          <Button
            label="Quitar hora"
            variant="link"
            onPress={() => cambiar({ hora: null })}
          />
        )}
      </Grupo>

      <Campo
        titulo="Especialista (opcional)"
        placeholder="Ej. Cardióloga, Dra. Rojas"
        valor={borrador.especialista}
        alCambiar={(especialista) => cambiar({ especialista })}
      />
      <Campo
        titulo="Lugar (opcional)"
        placeholder="Ej. Hospital, piso 3"
        valor={borrador.lugar}
        alCambiar={(lugar) => cambiar({ lugar })}
      />
      <Campo
        titulo="Preguntas para llevar (opcional)"
        placeholder="Una por línea"
        valor={borrador.preguntas}
        alCambiar={(preguntas) => cambiar({ preguntas })}
        largo
      />
      <Campo
        titulo="Notas (opcional)"
        placeholder="Ej. Ir en ayunas"
        valor={borrador.notas}
        alCambiar={(notas) => cambiar({ notas })}
        largo
      />

      {intento && !dia && (
        <Text color="alertInk" accessibilityLiveRegion="polite">
          Falta elegir la fecha.
        </Text>
      )}
      <Button
        label="Guardar"
        onPress={() => {
          if (dia) onGuardar({ ...borrador, dia });
          else setIntento(true);
        }}
      />
      {onBorrar && (
        <Button label="Borrar control" variant="link" onPress={onBorrar} />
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

function Campo({
  titulo,
  placeholder,
  valor,
  alCambiar,
  largo = false,
}: {
  titulo: string;
  placeholder: string;
  valor: string;
  alCambiar: (texto: string) => void;
  largo?: boolean;
}) {
  return (
    <Grupo titulo={titulo}>
      <TextInput
        multiline={largo}
        value={valor}
        onChangeText={alCambiar}
        placeholder={placeholder}
        placeholderTextColor={colors.inkSoft}
        accessibilityLabel={titulo}
        style={[type.body, corner, styles.campo, largo && styles.largo]}
      />
    </Grupo>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  grupo: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  campo: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    minHeight: sizes.touchMin,
    paddingHorizontal: space.md,
    color: colors.ink,
  },
  largo: {
    borderRadius: radius.card,
    minHeight: 96,
    paddingVertical: space.md,
    textAlignVertical: 'top',
  },
});
