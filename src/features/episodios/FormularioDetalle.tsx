import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { colors, corner, radius, space, type } from '@/theme';
import { formatearHora } from '@/utils/fechas';

import {
  alternar,
  conFecha,
  conHora,
  hastaAhora,
  llevaDuracion,
  type Detalle,
} from './detalle';
import { abrirSelector } from './selectorFecha';
import type {
  Actividad,
  Duracion,
  Recuperacion,
  Sintoma,
  TipoEpisodio,
} from './esquema';

const dosDigitos = (n: number) => String(n).padStart(2, '0');

const TIPO: Record<TipoEpisodio, string> = {
  desmayo: 'Desmayo',
  casiDesmayo: 'Casi desmayo',
};
const DURACION: Record<Duracion, string> = {
  segundos: 'Segundos',
  menosDeUnMinuto: 'Menos de 1 min',
  unoACincoMinutos: '1 a 5 min',
  masDeCincoMinutos: 'Más de 5 min',
};
const ACTIVIDAD: Record<Actividad, string> = {
  dePie: 'De pie',
  caminando: 'Caminando',
  sentada: 'Sentada',
  enLaMicro: 'En la micro',
  ducha: 'Ducha',
  ejercicio: 'Ejercicio',
  despuesDeComer: 'Después de comer',
  acostada: 'Acostada',
};
const SINTOMA: Record<Sintoma, string> = {
  mareo: 'Mareo',
  visionBorrosa: 'Visión borrosa',
  sudor: 'Sudor',
  nauseas: 'Náuseas',
  palpitaciones: 'Palpitaciones',
  zumbido: 'Zumbido en los oídos',
  debilidad: 'Debilidad',
};
const RECUPERACION: Record<Recuperacion, string> = {
  rapida: 'Rápida',
  enMinutos: 'En minutos',
  lenta: 'Lenta',
};

type Props = {
  inicial: Detalle;
  onGuardar: (detalle: Detalle) => void;
  onBorrar: () => void;
};

/** Formulario del episodio: todo opcional, se guarda con el botón. */
export function FormularioDetalle({ inicial, onGuardar, onBorrar }: Props) {
  const [detalle, setDetalle] = useState(inicial);
  const [ahora] = useState(() => new Date());
  const cambiar = (cambio: Partial<Detalle>) =>
    setDetalle((previo) => ({ ...previo, ...cambio }));

  const { ocurridoEn } = detalle;
  const fecha = `${dosDigitos(ocurridoEn.getDate())}/${dosDigitos(ocurridoEn.getMonth() + 1)}/${ocurridoEn.getFullYear()}`;

  return (
    <View style={styles.form}>
      <Grupo titulo="Tipo">
        {(Object.keys(TIPO) as TipoEpisodio[]).map((tipo) => (
          <Chip
            key={tipo}
            label={TIPO[tipo]}
            selected={detalle.tipo === tipo}
            onPress={() => cambiar({ tipo })}
          />
        ))}
      </Grupo>

      <Grupo titulo="Cuándo">
        <Chip
          label={fecha}
          selected={false}
          onPress={() =>
            abrirSelector('date', ocurridoEn, ahora, (elegida) =>
              cambiar({
                ocurridoEn: hastaAhora(conFecha(ocurridoEn, elegida), ahora),
              }),
            )
          }
        />
        <Chip
          label={formatearHora(ocurridoEn)}
          selected={false}
          onPress={() =>
            abrirSelector('time', ocurridoEn, ahora, (elegida) =>
              cambiar({
                ocurridoEn: hastaAhora(conHora(ocurridoEn, elegida), ahora),
              }),
            )
          }
        />
      </Grupo>

      {llevaDuracion(detalle.tipo) && (
        <Grupo titulo="Duración">
          {(Object.keys(DURACION) as Duracion[]).map((duracion) => (
            <Chip
              key={duracion}
              label={DURACION[duracion]}
              selected={detalle.duracion === duracion}
              onPress={() =>
                cambiar({
                  duracion: detalle.duracion === duracion ? null : duracion,
                })
              }
            />
          ))}
        </Grupo>
      )}

      <Grupo titulo="Qué estaba haciendo">
        {(Object.keys(ACTIVIDAD) as Actividad[]).map((actividad) => (
          <Chip
            key={actividad}
            label={ACTIVIDAD[actividad]}
            selected={detalle.actividad === actividad}
            onPress={() =>
              cambiar({
                actividad: detalle.actividad === actividad ? null : actividad,
              })
            }
          />
        ))}
      </Grupo>

      <Grupo titulo="Síntomas previos">
        {(Object.keys(SINTOMA) as Sintoma[]).map((sintoma) => (
          <Chip
            key={sintoma}
            label={SINTOMA[sintoma]}
            selected={detalle.sintomas.includes(sintoma)}
            onPress={() =>
              cambiar({ sintomas: alternar(detalle.sintomas, sintoma) })
            }
          />
        ))}
      </Grupo>

      <Grupo titulo="Calor">
        <SiNo valor={detalle.calor} onCambio={(calor) => cambiar({ calor })} />
      </Grupo>
      <Grupo titulo="¿Se golpeó?">
        <SiNo valor={detalle.golpe} onCambio={(golpe) => cambiar({ golpe })} />
      </Grupo>
      <Grupo titulo="¿Con regla?">
        <SiNo valor={detalle.regla} onCambio={(regla) => cambiar({ regla })} />
      </Grupo>

      <Grupo titulo="Recuperación">
        {(Object.keys(RECUPERACION) as Recuperacion[]).map((recuperacion) => (
          <Chip
            key={recuperacion}
            label={RECUPERACION[recuperacion]}
            selected={detalle.recuperacion === recuperacion}
            onPress={() =>
              cambiar({
                recuperacion:
                  detalle.recuperacion === recuperacion ? null : recuperacion,
              })
            }
          />
        ))}
      </Grupo>

      <Grupo titulo="Notas">
        <TextInput
          multiline
          value={detalle.notas}
          onChangeText={(notas) => cambiar({ notas })}
          placeholder="Lo que quieras anotar"
          placeholderTextColor={colors.inkSoft}
          accessibilityLabel="Notas"
          style={[type.body, corner, styles.notas]}
        />
      </Grupo>

      <Button label="Guardar" onPress={() => onGuardar(detalle)} />
      <Button label="Borrar episodio" variant="link" onPress={onBorrar} />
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

/** Sí / No: tocar la opción elegida otra vez la deja sin responder. */
function SiNo({
  valor,
  onCambio,
}: {
  valor: boolean | null;
  onCambio: (v: boolean | null) => void;
}) {
  return (
    <>
      <Chip
        label="Sí"
        selected={valor === true}
        onPress={() => onCambio(valor === true ? null : true)}
      />
      <Chip
        label="No"
        selected={valor === false}
        onPress={() => onCambio(valor === false ? null : false)}
      />
    </>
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
