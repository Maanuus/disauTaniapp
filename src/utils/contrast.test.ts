import { contrastRatio } from './contrast';

describe('contrastRatio', () => {
  it('da 21 para negro sobre blanco', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('da 1 para el mismo color', () => {
    expect(contrastRatio('#2E8C7E', '#2E8C7E')).toBe(1);
  });

  it('no depende del orden', () => {
    expect(contrastRatio('#16403F', '#EEF7F4')).toBe(
      contrastRatio('#EEF7F4', '#16403F'),
    );
  });

  it('coincide con un valor conocido (#767676 sobre blanco ≈ 4,54)', () => {
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
  });

  it('rechaza colores que no son #RRGGBB', () => {
    expect(() => contrastRatio('#FFF', '#000000')).toThrow('Color inválido');
  });
});
