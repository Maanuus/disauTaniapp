import { Stack } from 'expo-router';

import { colors, useAppFonts } from '@/theme';

export default function RootLayout() {
  const fontsReady = useAppFonts();
  if (!fontsReady) {
    return null;
  }
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}
