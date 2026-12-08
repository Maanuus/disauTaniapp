import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Carita } from '@/components/Carita';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, radius, sizes, space } from '@/theme';

import type { TipoEpisodio } from './esquema';

type Props = { alTocar: (tipo: TipoEpisodio) => void };

/** Botón grande de Hoy: un toque registra un desmayo; debajo, un casi desmayo. */
export function BotonEpisodio({ alTocar }: Props) {
  return (
    <View style={styles.wrap}>
      <Touch
        accessibilityRole="button"
        accessibilityLabel="Me desmayé. Un toque y queda guardado."
        onPress={() => alTocar('desmayo')}
        style={[styles.card, corner]}
      >
        <Carita size={72} />
        <View style={styles.text}>
          <Text variant="episode">Me desmayé</Text>
          <Text variant="label" color="alertInk">
            Un toque y queda guardado
          </Text>
        </View>
      </Touch>
      <Button
        label="Casi me desmayo"
        variant="link"
        onPress={() => alTocar('casiDesmayo')}
        style={styles.link}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  card: {
    minHeight: sizes.episodeButton,
    backgroundColor: colors.alert,
    borderRadius: radius.episode,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.xl,
  },
  text: { flex: 1, gap: space.xs },
  link: { alignSelf: 'center' },
});
