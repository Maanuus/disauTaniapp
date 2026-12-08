import { Image, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, radius, sizes, space } from '@/theme';

import type { TipoEpisodio } from './esquema';

const ilustracion = require('@/assets/images/persona-recostada.webp');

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
        <View style={styles.fondo}>
          <Image
            source={ilustracion}
            resizeMode="contain"
            style={styles.figura}
          />
          <Text variant="episode" style={styles.texto}>
            Me desmayé
          </Text>
          <Text variant="label" color="alertInk" style={styles.texto}>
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
    backgroundColor: colors.alert,
    borderRadius: radius.episode,
    overflow: 'hidden',
  },
  fondo: {
    minHeight: sizes.episodeButton,
    padding: space.xl,
    gap: space.xs,
  },
  // La figura ocupa la mitad de abajo; el texto va arriba y no se encima.
  figura: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: '100%',
    height: sizes.episodeButton * 0.8,
  },
  // La figura ocupa la izquierda y abajo: el texto va arriba a la derecha.
  texto: { textAlign: 'right' },
  link: { alignSelf: 'center' },
});
