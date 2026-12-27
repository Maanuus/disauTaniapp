import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { abrirSelector } from '@/features/episodios/selectorFecha';
import { colors, corner, radius, space, type } from '@/theme';
import { desdeIsoLocal, formatearFecha } from '@/utils/fechas';

import {
  aDia,
  aHoraTexto,
  camposInvalidos,
  desdeHoraTexto,
  ordenarHorarios,
  type BorradorPastilla,
  type CampoPastilla,
} from './logica';
import { REPETICIONES, UNIDADES, type Repeticion } from './esquema';

const ETIQUETA_CAMPO: Record<CampoPastilla, string> = {
  nombre: 'nombre',
  dosis: 'dosis',
  unidad: 'unidad',
  horarios: 'al menos un horario',
  dias: 'al menos un día de la semana',
  inicio: 'fecha de inicio',
  termino: 'fecha de término posterior al inicio',
  stock: 'cuántas te quedan (un número)',
  porToma: 'cuántas usas en cada toma',
};

const REPETICION: Record<Repeticion, string> = {
  diaria: 'Todos los días',
  diaMedio: 'Día por medio',
  semanal: 'Días de la semana',
};

/** Lunes = 1 … domingo = 7, como en la lógica. */
const DIAS: [number, string][] = [
  [1, 'Lun'],
  [2, 'Mar'],
  [3, 'Mié'],
  [4, 'Jue'],
  [5, 'Vie'],
  [6, 'Sáb'],
  [7, 'Dom'],
];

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

      <Grupo titulo="Repetición">
        <View style={styles.chips}>
          {REPETICIONES.map((repeticion) => (
            <Chip
              key={repeticion}
              label={REPETICION[repeticion]}
              selected={borrador.repeticion === repeticion}
              onPress={() => cambiar({ repeticion })}
            />
          ))}
        </View>
        {borrador.repeticion === 'semanal' && (
          <View style={styles.chips}>
            {DIAS.map(([numero, etiqueta]) => (
              <Chip
                key={numero}
                label={etiqueta}
                selected={borrador.diasSemana.includes(numero)}
                onPress={() =>
                  cambiar({
                    diasSemana: borrador.diasSemana.includes(numero)
                      ? borrador.diasSemana.filter((d) => d !== numero)
                      : [...borrador.diasSemana, numero],
                  })
                }
              />
            ))}
          </View>
        )}
        {borrador.repeticion === 'diaMedio' && (
          <Chip
            label={`Inicio: ${borrador.inicio ? formatearFecha(borrador.inicio) : 'elegir fecha'}`}
            selected={false}
            onPress={() =>
              abrirSelector(
                'date',
                borrador.inicio ? desdeIsoLocal(borrador.inicio) : new Date(),
                SIN_TOPE,
                (elegida) => cambiar({ inicio: aDia(elegida) }),
              )
            }
          />
        )}
      </Grupo>

      <Grupo titulo="Término (opcional)">
        <View style={styles.horario}>
          <Chip
            label={
              borrador.termino
                ? `Hasta ${formatearFecha(borrador.termino)}`
                : 'Sin fecha de término'
            }
            selected={false}
            onPress={() =>
              abrirSelector(
                'date',
                borrador.termino ? desdeIsoLocal(borrador.termino) : new Date(),
                SIN_TOPE,
                (elegida) => cambiar({ termino: aDia(elegida) }),
              )
            }
          />
          {borrador.termino && (
            <Button
              label="Quitar"
              variant="link"
              onPress={() => cambiar({ termino: null })}
            />
          )}
        </View>
      </Grupo>

      <Grupo titulo="¿Cuántas te quedan? (opcional)">
        <TextInput
          value={borrador.stock}
          onChangeText={(stock) => cambiar({ stock })}
          placeholder="Ej. 30"
          placeholderTextColor={colors.inkSoft}
          keyboardType="decimal-pad"
          accessibilityLabel="Cuántas te quedan"
          style={[type.body, corner, styles.campo]}
        />
        {borrador.stock.trim() !== '' && (
          <>
            <Text color="inkSoft">Cuántas usas en cada toma</Text>
            <TextInput
              value={borrador.porToma}
              onChangeText={(porToma) => cambiar({ porToma })}
              placeholder="Ej. 1 o 0,5"
              placeholderTextColor={colors.inkSoft}
              keyboardType="decimal-pad"
              accessibilityLabel="Cuántas usas en cada toma"
              style={[type.body, corner, styles.campo]}
            />
          </>
        )}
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
