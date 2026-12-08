import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme';

type Props = { size?: number };

/** Carita del botón de episodio. Decorativa: el texto ya dice lo mismo. */
export function Carita({ size = 72 }: Props) {
  const stroke = {
    stroke: colors.alertInk,
    strokeWidth: 2.5,
    strokeLinecap: 'round',
    fill: 'none',
  } as const;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      focusable={false}
    >
      <Circle cx="32" cy="32" r="30" fill={colors.alertSoft} />
      <Circle cx="16" cy="38" r="5" fill={colors.alertCheek} opacity={0.8} />
      <Circle cx="48" cy="38" r="5" fill={colors.alertCheek} opacity={0.8} />
      <Path d="M20 29 Q24 34 28 29" {...stroke} />
      <Path d="M36 29 Q40 34 44 29" {...stroke} />
      <Path d="M29 41 Q32 43.5 35 41" {...stroke} />
    </Svg>
  );
}
