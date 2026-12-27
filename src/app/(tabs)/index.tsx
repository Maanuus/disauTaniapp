import { Link, router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { TarjetaAgua } from '@/features/agua/TarjetaAgua';
import { useAgua } from '@/features/agua/useAgua';
import { ProximoControl } from '@/features/controles/ProximoControl';
import { useControles } from '@/features/controles/useControles';
import { BotonEpisodio } from '@/features/episodios/BotonEpisodio';
import { useRegistrarEpisodio } from '@/features/episodios/useRegistrarEpisodio';
import { RegistroElectrolitos } from '@/features/electrolitos/RegistroElectrolitos';
import { FranjaAlertas } from '@/features/recordatorios/FranjaAlertas';
import { TarjetaPastillasHoy } from '@/features/pastillas/TarjetaPastillasHoy';
import { TarjetaStockBajo } from '@/features/pastillas/TarjetaStockBajo';
import { usePastillasDeHoy } from '@/features/pastillas/usePastillasDeHoy';
import { colors, sizes, space } from '@/theme';

export default function Hoy() {
  const registrar = useRegistrarEpisodio();
  const { filas, alertas, marcar } = usePastillasDeHoy();
  const { totalMl, sumar } = useAgua();
  const controles = useControles();
  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="screenTitle">Hoy</Text>
        <Link href="/ajustes" asChild>
          <Touch
            accessibilityRole="button"
            accessibilityLabel="Ajustes"
            style={styles.settings}
          >
            <Settings
              size={sizes.icon}
              strokeWidth={sizes.iconStroke}
              color={colors.teal}
            />
          </Touch>
        </Link>
      </View>
      <FranjaAlertas />
      <BotonEpisodio alTocar={registrar} />
      {filas && <TarjetaPastillasHoy filas={filas} alMarcar={marcar} />}
      <TarjetaStockBajo
        alertas={alertas}
        onElegir={(id) => router.push(`/pastillas/${id}`)}
      />
      {controles && <ProximoControl controles={controles} ahora={new Date()} />}
      <View style={styles.accesos}>
        <Button
          label="Anotar síntomas"
          onPress={() => router.push('/sintomas')}
        />
        <Button
          label="Ver mis episodios"
          onPress={() => router.push('/episodios')}
        />
      </View>
      {totalMl !== null && <TarjetaAgua totalMl={totalMl} alSumar={sumar} />}
      <RegistroElectrolitos />
    </Screen>
  );
}

const styles = StyleSheet.create({
  accesos: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settings: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
