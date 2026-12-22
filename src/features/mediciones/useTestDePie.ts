import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';
import { Vibration } from 'react-native';

import { useToast } from '@/components/Toast';
import { obtenerBase } from '@/db/cliente';

import type { Medicion } from './esquema';
import { nuevaMedicion, type Borrador } from './logica';
import { insertarMedicion } from './repositorio';
import {
  avanzarReloj,
  faltan,
  MINUTOS,
  pararse,
  siguiente,
  TEST_INICIAL,
} from './testDePie';

const VIBRACION = [0, 500, 250, 500];

/** Test de pie: cada toma se guarda al anotarla, así detenerse no pierde nada. */
export function useTestDePie() {
  const mostrar = useToast();
  const [estado, setEstado] = useState(TEST_INICIAL);
  const [tomas, setTomas] = useState<Medicion[]>([]);
  const [testId] = useState(() => Crypto.randomUUID());

  const { fase, paso } = estado;
  useEffect(() => {
    if (fase !== 'dePie') return;
    const reloj = setInterval(
      () => setEstado((previo) => avanzarReloj(previo, Date.now())),
      1000,
    );
    return () => clearInterval(reloj);
  }, [fase]);

  const tocaMedir = fase === 'dePie' && faltan(estado) === 0;
  useEffect(() => {
    if (tocaMedir) Vibration.vibrate(VIBRACION);
  }, [tocaMedir, paso]);

  const seguir = () => setEstado(siguiente);

  const guardar = async () => {
    const dePie = fase === 'dePie';
    const toma: Medicion = {
      ...nuevaMedicion(
        Crypto.randomUUID(),
        { ...estado.borrador, posicion: dePie ? 'dePie' : 'acostada' },
        new Date(),
      ),
      minutoDePie: dePie ? MINUTOS[paso] : null,
      testId,
    };
    try {
      await insertarMedicion(obtenerBase(), toma);
    } catch {
      mostrar({ message: 'No se pudo guardar. Intenta de nuevo.' });
      return;
    }
    setTomas((previas) => [...previas, toma]);
    seguir();
  };

  return {
    estado,
    tomas,
    guardar,
    saltar: seguir,
    escribir: (cambio: Partial<Borrador>) =>
      setEstado((previo) => ({
        ...previo,
        borrador: { ...previo.borrador, ...cambio },
      })),
    pararse: () => setEstado((previo) => pararse(previo, Date.now())),
    detener: () => setEstado((previo) => ({ ...previo, fase: 'resumen' })),
  };
}
