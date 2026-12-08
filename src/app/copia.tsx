import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { obtenerBase } from '@/db/cliente';
import {
  cifrarCopia,
  contrasenaValida,
  descifrarCopia,
  LARGO_MINIMO_CONTRASENA,
} from '@/db/copiaCifrada';
import { exportarDatos, fusionarDatos } from '@/db/copia';
import { colors, corner, sizes, space, type } from '@/theme';

export default function Copia() {
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const correcta = contrasenaValida(contrasena);

  const ejecutar = async (tarea: () => Promise<string>) => {
    setOcupado(true);
    try {
      setMensaje(await tarea());
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'Algo falló.');
    } finally {
      setOcupado(false);
    }
  };

  const crear = () =>
    ejecutar(async () => {
      const texto = await exportarDatos(obtenerBase());
      const sobre = cifrarCopia(texto, contrasena);
      const archivo = new File(Paths.cache, 'disautonomia-copia.copia');
      if (archivo.exists) archivo.delete();
      archivo.create();
      archivo.write(sobre);
      await Sharing.shareAsync(archivo.uri, { dialogTitle: 'Guardar copia' });
      return 'Copia creada. Guárdala donde quieras.';
    });

  const restaurar = () =>
    ejecutar(async () => {
      const resultado = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
      });
      if (resultado.canceled) return '';
      const sobre = await new File(resultado.assets[0].uri).text();
      const texto = descifrarCopia(sobre, contrasena);
      await fusionarDatos(obtenerBase(), texto);
      return 'Copia restaurada. Lo que ya había en la app se conservó.';
    });

  return (
    <Screen>
      <Touch
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.back}
      >
        <ChevronLeft
          size={sizes.icon}
          strokeWidth={sizes.iconStroke}
          color={colors.teal}
        />
        <Text variant="value" color="teal">
          Volver
        </Text>
      </Touch>
      <Text variant="screenTitle">Copia de seguridad</Text>
      <Text color="inkSoft">
        La copia va cifrada con una contraseña que solo tú conoces. Sin ella no
        se puede abrir.
      </Text>
      <TextInput
        value={contrasena}
        onChangeText={setContrasena}
        secureTextEntry
        placeholder={`Contraseña (mínimo ${LARGO_MINIMO_CONTRASENA} caracteres)`}
        placeholderTextColor={colors.inkSoft}
        style={[type.body, styles.campo, corner]}
        accessibilityLabel="Contraseña de la copia"
      />
      <View style={styles.botones}>
        <Button
          label="Crear copia"
          onPress={crear}
          style={correcta && !ocupado ? undefined : styles.deshabilitado}
        />
        <Button label="Restaurar copia" variant="link" onPress={restaurar} />
      </View>
      {mensaje !== '' && (
        <Text variant="label" color="inkSoft">
          {mensaje}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: sizes.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  campo: {
    backgroundColor: colors.surface,
    padding: space.lg,
    minHeight: sizes.touchMin,
    color: colors.ink,
  },
  botones: {
    gap: space.sm,
  },
  deshabilitado: {
    opacity: 0.5,
  },
});
