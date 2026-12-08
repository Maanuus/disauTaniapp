import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  colors,
  corner,
  layout,
  nonTextPairs,
  radius,
  sizes,
  space,
  textPairs,
  type,
  type ColorToken,
  type TypeVariant,
} from '@/theme';
import { Carita } from '@/components/Carita';
import { PastillaSonriente } from '@/components/PastillaSonriente';
import { AA_NON_TEXT, AA_TEXT, contrastRatio } from '@/utils/contrast';

/** Catálogo del tema: colores, contraste, texto, radios y espacios. */
export default function ThemeCatalog() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + layout.screenPadding },
      ]}
    >
      <Text style={type.screenTitle}>Tema</Text>
      <Text style={type.label}>Menta pulida · Nunito</Text>
      <Link href="/dev/componentes">
        <Text style={[type.label, { color: colors.teal }]}>Componentes →</Text>
      </Link>

      <Section title="Carita y pastilla">
        <Row first>
          <View style={[styles.faceBox, corner]}>
            <Carita size={72} />
          </View>
          <View style={styles.rowText}>
            <Text style={type.value}>Carita</Text>
            <Text style={type.label}>72 · botón de episodio</Text>
          </View>
        </Row>
        <Row first={false}>
          <PastillaSonriente size={72} />
          <View style={styles.rowText}>
            <Text style={type.value}>Pastilla sonriente</Text>
            <Text style={type.label}>72 · lista de pastillas</Text>
          </View>
        </Row>
        <Row first={false}>
          <Carita size={32} />
          <PastillaSonriente size={32} />
          <Text style={type.label}>Tamaño 32</Text>
        </Row>
      </Section>

      <Section title="Colores">
        {(Object.keys(colors) as ColorToken[]).map((token, i) => (
          <Row key={token} first={i === 0}>
            <View style={[styles.swatch, { backgroundColor: colors[token] }]} />
            <View style={styles.rowText}>
              <Text style={type.value}>{token}</Text>
              <Text style={type.label}>{colors[token]}</Text>
            </View>
          </Row>
        ))}
      </Section>

      <Section title="Contraste del texto (mínimo 4,5)">
        {textPairs.map(([fg, bg], i) => (
          <PairRow
            key={`${fg}-${bg}`}
            fg={fg}
            bg={bg}
            min={AA_TEXT}
            first={i === 0}
          />
        ))}
      </Section>

      <Section title="Contraste de íconos y rellenos (mínimo 3)">
        {nonTextPairs.map(([fg, bg], i) => (
          <PairRow
            key={`${fg}-${bg}`}
            fg={fg}
            bg={bg}
            min={AA_NON_TEXT}
            first={i === 0}
          />
        ))}
      </Section>

      <Section title="Texto">
        {(Object.keys(type) as TypeVariant[]).map((variant, i) => (
          <Row key={variant} first={i === 0}>
            <View style={styles.rowText}>
              <Text style={type[variant]}>Me desmayé a las 14:32</Text>
              <Text style={type.label}>
                {variant} · {type[variant].fontSize}/{type[variant].lineHeight}{' '}
                · {type[variant].fontWeight}
              </Text>
            </View>
          </Row>
        ))}
      </Section>

      <Section title="Radios">
        <View style={styles.wrap}>
          {(Object.keys(radius) as (keyof typeof radius)[]).map((name) => (
            <View key={name} style={styles.radiusItem}>
              <View
                style={[
                  styles.radiusBox,
                  corner,
                  { borderRadius: radius[name] },
                ]}
              />
              <Text style={type.label}>
                {name} · {radius[name]}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Espacios">
        {(Object.keys(space) as (keyof typeof space)[]).map((name, i) => (
          <Row key={name} first={i === 0}>
            <View style={[styles.spaceBar, { width: space[name] * 4 }]} />
            <Text style={type.label}>
              {name} · {space[name]}
            </Text>
          </Row>
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={type.section}>{title}</Text>
      <View style={[styles.card, corner]}>{children}</View>
    </View>
  );
}

function Row({
  first,
  children,
}: {
  first: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.row, !first && styles.rowDivider]}>{children}</View>
  );
}

function PairRow({
  fg,
  bg,
  min,
  first,
}: {
  fg: ColorToken;
  bg: ColorToken;
  min: number;
  first: boolean;
}) {
  const ratio = contrastRatio(colors[fg], colors[bg]);
  const ok = ratio >= min;
  return (
    <Row first={first}>
      <View style={[styles.sample, corner, { backgroundColor: colors[bg] }]}>
        <Text style={[type.value, { color: colors[fg] }]}>Aa</Text>
      </View>
      <View style={styles.rowText}>
        <Text style={type.value}>
          {fg} / {bg}
        </Text>
        {/* Nunca solo color: el resultado va también en texto. */}
        <Text style={type.label}>
          {ratio.toFixed(2).replace('.', ',')} ·{' '}
          {ok ? '✓ cumple' : '✗ no cumple'}
        </Text>
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    padding: layout.screenPadding,
    gap: space.xs,
  },
  section: { marginTop: layout.sectionGap, gap: space.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: space.lg,
  },
  row: {
    minHeight: sizes.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
  },
  rowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  rowText: { flex: 1, gap: space.xs },
  faceBox: {
    backgroundColor: colors.alert,
    borderRadius: radius.button,
    padding: space.sm,
  },
  swatch: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  sample: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.lg,
    paddingVertical: space.lg,
  },
  radiusItem: { alignItems: 'center', gap: space.sm },
  radiusBox: {
    width: sizes.row,
    height: sizes.row,
    backgroundColor: colors.mint,
  },
  spaceBar: {
    height: space.md,
    borderRadius: radius.pill,
    backgroundColor: colors.mintStrong,
  },
});
