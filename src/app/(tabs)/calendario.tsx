import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { ListaControles } from '@/features/controles/ListaControles';
import { useControles } from '@/features/controles/useControles';
import { NUEVO } from '@/features/controles/useDetalleControl';

export default function Calendario() {
  const controles = useControles();
  return (
    <Screen>
      <Text variant="screenTitle">Calendario</Text>
      <Button
        label="Agregar control"
        onPress={() =>
          router.push({ pathname: '/controles/[id]', params: { id: NUEVO } })
        }
      />
      {controles && <ListaControles controles={controles} ahora={new Date()} />}
    </Screen>
  );
}
