import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, DoneLabel } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ListCard } from '@/components/ListCard';
import { PastillaSonriente } from '@/components/PastillaSonriente';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useToast } from '@/components/Toast';
import { TarjetaAgua } from '@/features/agua/TarjetaAgua';
import { ML_POR_VASO } from '@/features/agua/logica';
import { BotonEpisodio } from '@/features/episodios/BotonEpisodio';
import { ListaEpisodios } from '@/features/episodios/ListaEpisodios';
import { mensajeGuardado } from '@/features/episodios/logica';
import { FormularioMedicion } from '@/features/mediciones/FormularioMedicion';
import { ListaMediciones } from '@/features/mediciones/ListaMediciones';
import {
  agruparPorDia,
  BORRADOR_VACIO,
  nuevaMedicion,
} from '@/features/mediciones/logica';
import { FormularioSintomas } from '@/features/sintomas/FormularioSintomas';
import { ListaAnotaciones } from '@/features/sintomas/ListaAnotaciones';
import { conNivel, nuevaAnotacion } from '@/features/sintomas/logica';
import { layout, space } from '@/theme';

const HORA_EJEMPLO = new Date(2026, 11, 22, 14, 32);
const MEDICION_EJEMPLO = {
  ...BORRADOR_VACIO,
  presionAlta: '110',
  presionBaja: '70',
  pulso: '72',
  posicion: 'dePie' as const,
};
const ANOTACION_EJEMPLO = conNivel(
  conNivel(nuevaAnotacion('s1', HORA_EJEMPLO), 'mareo', 3, HORA_EJEMPLO),
  'fatiga',
  1,
  HORA_EJEMPLO,
);

/** Catálogo de componentes base, con datos de ejemplo. */
export default function ComponentsCatalog() {
  const showToast = useToast();
  const noop = () => {};
  const [totalMl, setTotalMl] = useState(1250);
  const [anotacion, setAnotacion] = useState(ANOTACION_EJEMPLO);

  return (
    <Screen>
      <Text variant="screenTitle">Componentes</Text>
      <Link href="/dev" style={styles.link}>
        <Text variant="label" color="teal">
          ← Tema
        </Text>
      </Link>

      <Section title="Botones">
        <ListCard>
          <Item name="Suave" detail="Acción normal">
            <Button label="+250" onPress={noop} />
          </Item>
          <Item name="Urgente" detail="Algo atrasado">
            <Button label="Tomar" variant="urgent" onPress={noop} />
          </Item>
          <Item name="Enlace" detail="Acción secundaria">
            <Button label="Casi me desmayo" variant="link" onPress={noop} />
          </Item>
          <Item name="Hecho" detail="Resultado, sin botón">
            <DoneLabel label="Tomada" />
          </Item>
        </ListCard>
      </Section>

      <Section title="Chips">
        <View style={styles.chips}>
          <Chip label="Mareo" selected onPress={noop} />
          <Chip label="Sudor" selected={false} onPress={noop} />
          <Chip label="Náuseas" selected={false} onPress={noop} />
        </View>
      </Section>

      <Section title="Botón de episodio">
        <BotonEpisodio
          alTocar={(tipo) =>
            showToast({
              message: mensajeGuardado(new Date()),
              actionLabel: 'Deshacer',
              onAction: () => showToast({ message: 'Episodio deshecho' }),
            })
          }
        />
      </Section>

      <Section title="Lista de episodios">
        <ListaEpisodios
          dias={[
            {
              dia: '2026-12-08',
              titulo: 'Hoy',
              filas: [
                { id: 'a', texto: 'Desmayo · 14:32' },
                { id: 'b', texto: 'Casi desmayo · 08:10' },
              ],
            },
            {
              dia: '2026-12-07',
              titulo: 'Ayer',
              filas: [{ id: 'c', texto: 'Casi desmayo · 21:05' }],
            },
            {
              dia: '2026-12-04',
              titulo: 'Viernes 4/12',
              filas: [{ id: 'd', texto: 'Desmayo · 11:48' }],
            },
          ]}
        />
      </Section>

      <Section title="Lista en tarjeta">
        <ListCard>
          <Item name="Propranolol" detail="08:00 · 10 mg">
            <PastillaSonriente size={40} />
          </Item>
          <Item name="Fludrocortisona" detail="14:00 · 0,1 mg">
            <PastillaSonriente size={40} />
          </Item>
          <Item name="Magnesio" detail="21:00 · 300 mg">
            <PastillaSonriente size={40} />
          </Item>
        </ListCard>
      </Section>

      <TarjetaAgua totalMl={0} alSumar={noop} />
      <TarjetaAgua
        totalMl={totalMl}
        alSumar={() => setTotalMl(totalMl + ML_POR_VASO)}
      />

      <Section title="Síntomas">
        <FormularioSintomas
          valores={anotacion}
          alTocar={(sintoma, nivel) =>
            setAnotacion((previa) =>
              conNivel(previa, sintoma, nivel, HORA_EJEMPLO),
            )
          }
        />
      </Section>
      <ListaAnotaciones anotaciones={[ANOTACION_EJEMPLO]} alElegir={noop} />

      <Section title="Medición">
        <FormularioMedicion
          inicial={MEDICION_EJEMPLO}
          onGuardar={() => showToast({ message: 'Medición guardada' })}
        />
      </Section>
      <ListaMediciones
        dias={agruparPorDia(
          [nuevaMedicion('m1', MEDICION_EJEMPLO, HORA_EJEMPLO)],
          HORA_EJEMPLO,
        )}
      />

      <Section title="Aviso">
        <ListCard>
          <Item name="Con Deshacer" detail="Se va solo a los 10 s">
            <Button
              label="Mostrar"
              onPress={() =>
                showToast({
                  message: 'Episodio registrado a las 14:32',
                  actionLabel: 'Deshacer',
                  onAction: () => showToast({ message: 'Episodio deshecho' }),
                })
              }
            />
          </Item>
          <Item name="Sin acción" detail="Uno nuevo reemplaza al anterior">
            <Button
              label="Mostrar"
              onPress={() => showToast({ message: 'Pastilla guardada' })}
            />
          </Item>
        </ListCard>
      </Section>
    </Screen>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text variant="section">{title}</Text>
      {children}
    </View>
  );
}

/** Fila con nombre y detalle a la izquierda y el elemento a la derecha. */
function Item({
  name,
  detail,
  children,
}: {
  name: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <View style={styles.itemText}>
        <Text variant="value">{name}</Text>
        <Text variant="label">{detail}</Text>
      </View>
      {children}
    </>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: layout.sectionGap - layout.blockGap, gap: space.sm },
  itemText: { flex: 1, gap: space.xs },
  link: { alignSelf: 'flex-start' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
