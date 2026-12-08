import { Stack } from 'expo-router';

import { ToastProvider } from '@/components/Toast';
import { colors, useAppFonts } from '@/theme';

export default function RootLayout() {
  const fontsReady = useAppFonts();
  if (!fontsReady) {
    return null;
  }
  return (
    <ToastProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
    </ToastProvider>
  );
}
