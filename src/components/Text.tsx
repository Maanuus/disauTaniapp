import { Text as RNText, type TextProps } from 'react-native';

import { colors, type, type ColorToken, type TypeVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypeVariant;
  /** Cambia el color del estilo (por defecto, el del rol). */
  color?: ColorToken;
};

/** Texto con los estilos con nombre del tema. */
export function Text({ variant = 'body', color, style, ...rest }: Props) {
  return (
    <RNText
      style={[type[variant], color && { color: colors[color] }, style]}
      {...rest}
    />
  );
}
