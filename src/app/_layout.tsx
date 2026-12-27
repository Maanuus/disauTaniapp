import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ToastProvider } from '@/components/Toast';
import '@/features/recordatorios/tareaSegundoPlano';
import { useRecordatorios } from '@/features/recordatorios/useRecordatorios';
import { colors, useAppFonts } from '@/theme';

export default function RootLayout() {
  const fontsReady = useAppFonts();
  useRecordatorios();
  if (!fontsReady) {
    return null;
  }
  return (
    <ToastProvider>
      {/* El tema es siempre claro, aunque el teléfono esté en modo oscuro. */}
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
    </ToastProvider>
  );
}
