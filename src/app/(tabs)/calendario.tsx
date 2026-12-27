import { router } from 'expo-router';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { VistaCalendario } from '@/features/calendario/VistaCalendario';
import { useControles } from '@/features/controles/useControles';
import { NUEVO } from '@/features/controles/useDetalleControl';
import { useEpisodios } from '@/features/episodios/useEpisodios';

export default function Calendario() {
  const controles = useControles();
  const episodios = useEpisodios();
  return (
    <Screen>
      <Text variant="screenTitle">Calendario</Text>
      {controles && episodios && (
        <VistaCalendario
          controles={controles}
          episodios={episodios}
          ahora={new Date()}
          alAgregar={(dia) =>
            router.push({
              pathname: '/controles/[id]',
              params: { id: NUEVO, ...(dia && { dia }) },
            })
          }
        />
      )}
    </Screen>
  );
}
