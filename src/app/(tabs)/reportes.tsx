import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { ResumenAdherencia } from '@/features/pastillas/ResumenAdherencia';
import { useAdherencia } from '@/features/pastillas/useAdherencia';

export default function Reportes() {
  const { datos, cambiarPeriodo, anterior, siguiente } = useAdherencia();
  return (
    <Screen>
      <Text variant="screenTitle">Reportes</Text>
      <Button
        label="Resumen para el médico"
        onPress={() => router.push('/resumen')}
      />
      {datos === null && (
        <Text color="inkSoft">
          No se pudieron leer tus tomas. Cierra la app y vuelve a abrirla.
        </Text>
      )}
      {datos &&
        (datos.primero === null ? (
          <Text color="inkSoft">
            Cuando agregues una pastilla, aquí verás tus tomas.
          </Text>
        ) : (
          <ResumenAdherencia
            periodo={datos.periodo}
            resumen={datos.resumen}
            alCambiarPeriodo={cambiarPeriodo}
            alAnterior={anterior}
            alSiguiente={siguiente}
          />
        ))}
    </Screen>
  );
}
