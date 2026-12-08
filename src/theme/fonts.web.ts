import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';

import { fontFamily } from './typography';

/** En web los plugins no corren: Nunito se carga al abrir, con sus 4 pesos. */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts([
    {
      fontFamily,
      fontDefinitions: [
        { path: Nunito_400Regular, weight: 400 },
        { path: Nunito_600SemiBold, weight: 600 },
        { path: Nunito_700Bold, weight: 700 },
        { path: Nunito_800ExtraBold, weight: 800 },
      ],
    },
  ]);
  // Si falla, se muestra igual con la fuente del sistema.
  return loaded || error != null;
}
