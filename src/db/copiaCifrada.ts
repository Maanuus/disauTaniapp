import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';

/** Iteraciones de PBKDF2 para la contraseña: lentas a propósito para frenar la fuerza bruta. */
const ITERACIONES = 310_000;
export const LARGO_MINIMO_CONTRASENA = 8;

export const contrasenaValida = (contrasena: string) =>
  contrasena.length >= LARGO_MINIMO_CONTRASENA;

type Sobre = {
  version: 1;
  iter: number;
  sal: string;
  nonce: string;
  datos: string;
};

const derivar = (contrasena: string, sal: Uint8Array, iter: number) =>
  pbkdf2(sha256, utf8ToBytes(contrasena), sal, { c: iter, dkLen: 32 });

/** Cifra el texto con AES-GCM. La clave sale de la contraseña (PBKDF2 con sal aleatoria). */
export function cifrarCopia(
  texto: string,
  contrasena: string,
  iter = ITERACIONES,
): string {
  const sal = Crypto.getRandomBytes(16);
  const nonce = Crypto.getRandomBytes(12);
  const clave = derivar(contrasena, sal, iter);
  const datos = gcm(clave, nonce).encrypt(utf8ToBytes(texto));
  const sobre: Sobre = {
    version: 1,
    iter,
    sal: bytesToHex(sal),
    nonce: bytesToHex(nonce),
    datos: bytesToHex(datos),
  };
  return JSON.stringify(sobre);
}

/** Lanza un error con mensaje para la usuaria si la contraseña no coincide o el archivo está dañado. */
export function descifrarCopia(sobreTexto: string, contrasena: string): string {
  let sobre: Sobre;
  try {
    sobre = JSON.parse(sobreTexto) as Sobre;
  } catch {
    throw new Error('Este archivo no es una copia de la app');
  }
  if (sobre.version !== 1) throw new Error('Formato de copia no reconocido');
  const clave = derivar(contrasena, hexToBytes(sobre.sal), sobre.iter);
  try {
    const plano = gcm(clave, hexToBytes(sobre.nonce)).decrypt(
      hexToBytes(sobre.datos),
    );
    return new TextDecoder().decode(plano);
  } catch {
    throw new Error('Contraseña incorrecta o copia dañada');
  }
}
