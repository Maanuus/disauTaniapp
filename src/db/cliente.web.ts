// En web no hay base local (expo-sqlite pide un .wasm que Metro no resuelve):
// el catálogo /dev solo necesita que la app compile.
export type { Base } from './cliente';

export function obtenerBase(): never {
  throw new Error('La base local solo funciona en el teléfono.');
}
