import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

import { obtenerBase } from './cliente';
import migraciones from './migrations/migrations';

/** Aplica las migraciones al abrir y solo entonces muestra la app. */
export function PuertaBaseDatos({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(obtenerBase(), migraciones);
  if (error) {
    return (
      <Screen>
        <Text variant="section">No se pudo abrir tus datos</Text>
        <Text>Cierra la app y vuelve a abrirla. Tus registros siguen ahí.</Text>
      </Screen>
    );
  }
  return success ? children : null;
}
