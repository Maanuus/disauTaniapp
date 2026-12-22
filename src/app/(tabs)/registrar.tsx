import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

export default function Registrar() {
  return (
    <Screen>
      <Text variant="screenTitle">Registrar</Text>
      <Text color="inkSoft">Aquí se registrará lo del día.</Text>
      <Button
        label="Anotar síntomas"
        onPress={() => router.push('/sintomas')}
      />
      <Button
        label="Anotar medición"
        onPress={() => router.push('/mediciones')}
      />
      <Button label="Test de pie" onPress={() => router.push('/test-de-pie')} />
      <Button label="Mis pastillas" onPress={() => router.push('/pastillas')} />
    </Screen>
  );
}
