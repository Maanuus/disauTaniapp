import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect, useState } from 'react';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

import { obtenerBase, prepararBase } from './cliente';
import migraciones from './migrations/migrations';

/** Abre la base cifrada, aplica las migraciones y solo entonces muestra la app. */
export function PuertaBaseDatos({ children }: { children: React.ReactNode }) {
  const [abierta, setAbierta] = useState(false);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    prepararBase().then(
      () => setAbierta(true),
      () => setFallo(true),
    );
  }, []);
  if (fallo) return <AvisoError />;
  return abierta ? <Migrar>{children}</Migrar> : null;
}

function Migrar({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(obtenerBase(), migraciones);
  if (error) return <AvisoError />;
  return success ? children : null;
}

function AvisoError() {
  return (
    <Screen>
      <Text variant="section">No se pudo abrir tus datos</Text>
      <Text>Cierra la app y vuelve a abrirla. Tus registros siguen ahí.</Text>
    </Screen>
  );
}
