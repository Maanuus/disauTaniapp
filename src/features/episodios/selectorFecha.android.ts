import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

/**
 * Abre el selector nativo de Android. Android no respeta `maximumDate` en modo
 * hora: quien llama ajusta la hora con `hastaAhora` (ver detalle.ts).
 */
export function abrirSelector(
  modo: 'date' | 'time',
  valor: Date,
  ahora: Date,
  alElegir: (fecha: Date) => void,
) {
  DateTimePickerAndroid.open({
    value: valor,
    mode: modo,
    maximumDate: ahora,
    onValueChange: (_evento, fecha) => alElegir(fecha),
  });
}
