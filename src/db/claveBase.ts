const CLAVE_HEX = /^[0-9a-f]{64}$/;

/** Clave de 32 bytes en hex (64 caracteres). */
export function esClaveValida(clave: string): boolean {
  return CLAVE_HEX.test(clave);
}

/** Comando que SQLCipher necesita como primera instrucción. Valida antes de armar el SQL. */
export function pragmaClave(clave: string): string {
  if (!esClaveValida(clave))
    throw new Error('Clave de base con formato inválido');
  return `PRAGMA key = "x'${clave}'"`;
}
