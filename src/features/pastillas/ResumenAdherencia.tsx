import { Check, ChevronLeft, ChevronRight, Minus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ListCard } from '@/components/ListCard';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, radius, sizes, space } from '@/theme';
import { desdeIsoLocal } from '@/utils/fechas';

import {
  tituloPeriodo,
  type Adherencia,
  type DiaAdherencia,
  type Periodo,
} from './adherencia';

type Props = {
  periodo: Periodo;
  alCambiarPeriodo: (periodo: Periodo) => void;
  resumen: Adherencia;
  /** Sin función, la flecha queda apagada: no hay nada más hacia ese lado. */
  alAnterior?: () => void;
  alSiguiente?: () => void;
};

/** Tomas de una semana o un mes: total, día por día y por pastilla. */
export function ResumenAdherencia({
  periodo,
  alCambiarPeriodo,
  resumen,
  alAnterior,
  alSiguiente,
}: Props) {
  const { tomadas, total, dias, pastillas } = resumen;
  return (
    <>
      <View style={styles.periodos}>
        <Chip
          label="Semana"
          selected={periodo === 'semana'}
          onPress={() => alCambiarPeriodo('semana')}
        />
        <Chip
          label="Mes"
          selected={periodo === 'mes'}
          onPress={() => alCambiarPeriodo('mes')}
        />
      </View>

      <View style={styles.navegacion}>
        <Flecha Icono={ChevronLeft} etiqueta="Ver antes" onPress={alAnterior} />
        <Text variant="section">
          {tituloPeriodo(
            periodo,
            dias.map((d) => d.dia),
          )}
        </Text>
        <Flecha
          Icono={ChevronRight}
          etiqueta="Ver después"
          onPress={alSiguiente}
        />
      </View>

      <View style={[styles.tarjeta, corner]}>
        {total > 0 ? (
          <View style={styles.total}>
            <Text variant="section">
              {tomadas} de {total} tomas
            </Text>
            <Barra tomadas={tomadas} total={total} />
            <Text variant="label">{porcentaje(tomadas, total)} % tomadas</Text>
          </View>
        ) : (
          <Text color="inkSoft">No hay tomas en estas fechas.</Text>
        )}
        <Calendario dias={dias} />
        <View style={styles.leyenda}>
          {(['todas', 'algunas', 'ninguna'] as const).map((marca) => (
            <View key={marca} style={styles.item}>
              <Marca tipo={marca} />
              <Text variant="label">{NOMBRES[marca]}</Text>
            </View>
          ))}
        </View>
      </View>

      {pastillas.length > 0 && (
        <ListCard>
          {pastillas.map((p) => (
            <View
              key={p.id}
              accessible
              style={styles.pastilla}
              accessibilityLabel={`${p.nombre}: ${p.tomadas} de ${p.total} tomas`}
            >
              <View style={styles.nombre}>
                <Text variant="value" style={styles.encoge}>
                  {p.nombre}
                </Text>
                <Text variant="label">
                  {p.tomadas} de {p.total}
                </Text>
              </View>
              <Barra tomadas={p.tomadas} total={p.total} />
            </View>
          ))}
        </ListCard>
      )}
    </>
  );
}

/** Hacia abajo: nunca muestra 100 % si falta una toma. */
const porcentaje = (tomadas: number, total: number) =>
  Math.floor((tomadas * 100) / total);

function Barra({ tomadas, total }: { tomadas: number; total: number }) {
  return (
    <View style={styles.pista}>
      <View
        style={[styles.relleno, { width: `${porcentaje(tomadas, total)}%` }]}
      />
    </View>
  );
}

function Flecha({
  Icono,
  etiqueta,
  onPress,
}: {
  Icono: typeof ChevronLeft;
  etiqueta: string;
  onPress?: () => void;
}) {
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={styles.flecha}
    >
      <Icono
        size={sizes.icon}
        strokeWidth={sizes.iconStroke}
        color={onPress ? colors.teal : colors.line}
      />
    </Touch>
  );
}

const NOMBRES = { todas: 'Todas', algunas: 'Algunas', ninguna: 'Ninguna' };

/** Se distingue por forma, no solo por color. */
function Marca({ tipo }: { tipo: keyof typeof NOMBRES | null }) {
  return (
    <View
      style={[
        styles.marca,
        tipo === 'todas' && styles.todas,
        tipo === 'algunas' && styles.algunas,
        tipo === 'ninguna' && styles.ninguna,
      ]}
    >
      {tipo === 'todas' && (
        <Check size={sizes.iconSmall} color={colors.surface} />
      )}
      {tipo === 'algunas' && (
        <Minus size={sizes.iconSmall} color={colors.teal} />
      )}
    </View>
  );
}

const marcaDe = ({ tomadas, total }: DiaAdherencia) => {
  if (total === 0) return null;
  if (tomadas === total) return 'todas';
  return tomadas === 0 ? 'ninguna' : 'algunas';
};

/** Semana y mes usan la misma grilla, de lunes a domingo. */
function Calendario({ dias }: { dias: DiaAdherencia[] }) {
  const antes = (desdeIsoLocal(dias[0].dia).getDay() + 6) % 7;
  const celdas: (DiaAdherencia | null)[] = [
    ...Array<null>(antes).fill(null),
    ...dias,
  ];
  while (celdas.length % 7 !== 0) celdas.push(null);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) =>
    celdas.slice(i * 7, i * 7 + 7),
  );
  return (
    <View style={styles.calendario}>
      <View style={styles.semana}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((letra, i) => (
          <View key={i} style={styles.celda}>
            <Text variant="label">{letra}</Text>
          </View>
        ))}
      </View>
      {semanas.map((semana, i) => (
        <View key={i} style={styles.semana}>
          {semana.map((dia, j) => {
            if (!dia) return <View key={j} style={styles.celda} />;
            const fecha = desdeIsoLocal(dia.dia);
            return (
              <View
                key={j}
                accessible
                accessibilityLabel={`${fecha.getDate()}/${fecha.getMonth() + 1}: ${
                  dia.total > 0
                    ? `${dia.tomadas} de ${dia.total} tomas`
                    : 'sin tomas'
                }`}
                style={styles.celda}
              >
                <Text
                  variant="label"
                  color={dia.total > 0 ? 'ink' : 'inkMuted'}
                >
                  {fecha.getDate()}
                </Text>
                <Marca tipo={marcaDe(dia)} />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  periodos: { flexDirection: 'row', gap: space.sm },
  navegacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flecha: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.lg,
  },
  total: { gap: space.sm },
  pista: {
    height: sizes.progress,
    borderRadius: radius.pill,
    backgroundColor: colors.mint,
    overflow: 'hidden',
  },
  relleno: { height: '100%', backgroundColor: colors.mintStrong },
  calendario: { gap: space.sm },
  semana: { flexDirection: 'row' },
  celda: { flex: 1, alignItems: 'center', gap: space.xs },
  marca: {
    width: sizes.icon,
    height: sizes.icon,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todas: { backgroundColor: colors.mintStrong },
  algunas: { backgroundColor: colors.mint },
  ninguna: { borderWidth: 2, borderColor: colors.inkMuted },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pastilla: { flex: 1, gap: space.sm },
  nombre: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.md,
  },
  encoge: { flexShrink: 1 },
});
