import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const NOMBRE = 'claveBaseDatos';

const aHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Clave de la base en el almacén seguro del teléfono. `nueva` indica si se acaba de crear. */
export async function obtenerClave(): Promise<{
  clave: string;
  nueva: boolean;
}> {
  const guardada = await SecureStore.getItemAsync(NOMBRE);
  if (guardada) return { clave: guardada, nueva: false };
  const clave = aHex(await Crypto.getRandomBytesAsync(32));
  await SecureStore.setItemAsync(NOMBRE, clave);
  return { clave, nueva: true };
}
