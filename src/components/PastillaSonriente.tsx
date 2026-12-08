import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

type Props = { size?: number };

/** Pastilla de las listas de pastillas. Decorativa. */
export function PastillaSonriente({ size = 48 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      focusable={false}
    >
      <G transform="rotate(-30 32 32)">
        <Path
          d="M20 20 H32 V44 H20 A12 12 0 0 1 20 20 Z"
          fill={colors.mintDeep}
        />
        <Path d="M32 20 H44 A12 12 0 0 1 44 44 H32 Z" fill={colors.surface} />
        <Rect
          x="8"
          y="20"
          width="48"
          height="24"
          rx="12"
          fill="none"
          stroke={colors.teal}
          strokeWidth={2.5}
        />
        <Circle cx="38" cy="29" r="1.8" fill={colors.ink} />
        <Circle cx="46" cy="29" r="1.8" fill={colors.ink} />
        <Circle
          cx="35.5"
          cy="34"
          r="2.2"
          fill={colors.alertCheek}
          opacity={0.7}
        />
        <Circle
          cx="48.5"
          cy="34"
          r="2.2"
          fill={colors.alertCheek}
          opacity={0.7}
        />
        <Path
          d="M39.5 34.5 Q42 37.5 44.5 34.5"
          stroke={colors.ink}
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}
