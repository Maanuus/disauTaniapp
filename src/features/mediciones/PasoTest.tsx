import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { space } from '@/theme';

import { CamposMedicion, FILAS_TENSIOMETRO } from './CamposMedicion';
import { revisar, type Borrador } from './logica';
import { faltan, formatearReloj, MINUTOS, type EstadoTest } from './testDePie';

type Props = {
  estado: EstadoTest;
  alEscribir: (cambio: Partial<Borrador>) => void;
  alGuardar: () => void;
  alSaltar: () => void;
  alPararse: () => void;
};

/** Lo que toca hacer ahora en el test de pie, una sola cosa a la vez. */
export function PasoTest({
  estado,
  alEscribir,
  alGuardar,
  alSaltar,
  alPararse,
}: Props) {
  const { fase, paso, paradaEn, ahora, borrador } = estado;

  if (fase === 'lista') {
    return (
      <View style={styles.paso}>
        <Text variant="section">Ahora ponte de pie</Text>
        <Text>Apenas estés de pie, toca el botón. Ahí parte el reloj.</Text>
        <Button label="Ya me paré" onPress={alPararse} />
      </View>
    );
  }

  const minuto = MINUTOS[paso];
  const restante = fase === 'dePie' ? faltan(estado) : 0;
  if (restante > 0) {
    return (
      <View style={styles.paso}>
        <Text variant="section">Próxima medición: {minuto} min de pie</Text>
        <Text
          variant="timer"
          accessibilityLabel={`Faltan ${restante} segundos`}
          style={styles.reloj}
        >
          {formatearReloj(restante)}
        </Text>
        <Text color="inkSoft">
          El teléfono vibra cuando toque medir. Si te sientes mal, siéntate o
          recuéstate: puedes detener cuando quieras.
        </Text>
        <Button label="Saltar esta" variant="link" onPress={alSaltar} />
      </View>
    );
  }

  return (
    <View style={styles.paso}>
      <Text variant="section" accessibilityLiveRegion="polite">
        {fase === 'acostada'
          ? 'Acostada, mide tu presión y pulso'
          : `Mide ahora: ${minuto} min de pie`}
      </Text>
      {fase === 'dePie' && (
        <Text color="inkSoft">
          Llevas {formatearReloj((ahora - paradaEn) / 1000)} de pie.
        </Text>
      )}
      <Medir
        key={`${fase}${paso}`}
        borrador={borrador}
        alEscribir={alEscribir}
        alGuardar={alGuardar}
        alSaltar={alSaltar}
      />
    </View>
  );
}

function Medir({
  borrador,
  alEscribir,
  alGuardar,
  alSaltar,
}: Pick<Props, 'alEscribir' | 'alGuardar' | 'alSaltar'> & {
  borrador: Borrador;
}) {
  const [intento, setIntento] = useState(false);
  const { errores, avisos, vacio } = revisar(borrador);
  const conErrores = Object.keys(errores).length > 0;
  const conAvisos = Object.keys(avisos).length > 0;
  return (
    <>
      <CamposMedicion
        borrador={borrador}
        alCambiar={alEscribir}
        intento={intento}
        filas={FILAS_TENSIOMETRO}
      />
      {intento && (vacio || (conAvisos && !conErrores)) && (
        <Text color="alertInk" accessibilityLiveRegion="polite">
          {vacio
            ? 'Anota un valor o toca Saltar esta.'
            : 'Revisa lo marcado. Si está bien, toca Guardar y seguir otra vez.'}
        </Text>
      )}
      <Button
        label="Guardar y seguir"
        onPress={() => {
          // Con un número dudoso, el primer toque muestra el aviso.
          if (vacio || conErrores || (conAvisos && !intento)) setIntento(true);
          else alGuardar();
        }}
      />
      <Button label="Saltar esta" variant="link" onPress={alSaltar} />
    </>
  );
}

const styles = StyleSheet.create({
  paso: { gap: space.md },
  reloj: { textAlign: 'center' },
});
