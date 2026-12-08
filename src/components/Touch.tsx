import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

/** Pressable que atenúa al tocarlo: todo lo tocable da respuesta. */
export function Touch({ style, ...rest }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [style, pressed && styles.pressed]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ pressed: { opacity: 0.7 } });
