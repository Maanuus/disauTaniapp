import { desdeIsoLocal, DIAS } from '@/utils/fechas';

/** Lo que hay en un día del mes. */
export type Marcas = { controles: number; episodios: number };

/** Cuenta controles y episodios por día `AAAA-MM-DD`. */
export function marcasPorDia(
  controles: { dia: string }[],
  episodios: { ocurridoEn: string }[],
): Map<string, Marcas> {
  const marcas = new Map<string, Marcas>();
  const sumar = (dia: string, tipo: keyof Marcas) => {
    const previas = marcas.get(dia) ?? { controles: 0, episodios: 0 };
    marcas.set(dia, { ...previas, [tipo]: previas[tipo] + 1 });
  };
  controles.forEach((c) => sumar(c.dia, 'controles'));
  episodios.forEach((e) => sumar(e.ocurridoEn.slice(0, 10), 'episodios'));
  return marcas;
}

/** Lo que lee el lector de pantalla: "Lunes 28/12: 1 control, 2 episodios". */
export function lecturaDia(dia: string, hoy: string, marcas?: Marcas): string {
  const fecha = desdeIsoLocal(dia);
  const cuenta = (n: number, uno: string, varios: string) =>
    n > 0 ? `${n} ${n === 1 ? uno : varios}` : null;
  const contenido = [
    cuenta(marcas?.controles ?? 0, 'control', 'controles'),
    cuenta(marcas?.episodios ?? 0, 'episodio', 'episodios'),
  ].filter(Boolean);
  return [
    `${DIAS[fecha.getDay()]} ${fecha.getDate()}/${fecha.getMonth() + 1}`,
    dia === hoy ? ', hoy' : '',
    contenido.length > 0 ? `: ${contenido.join(', ')}` : '',
  ].join('');
}
