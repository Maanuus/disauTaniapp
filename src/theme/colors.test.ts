import { AA_NON_TEXT, AA_TEXT, contrastRatio } from '@/utils/contrast';

import { colors, nonTextPairs, textPairs } from './colors';

describe('paleta Menta pulida', () => {
  it.each(textPairs)('texto %s sobre %s cumple AA (4,5:1)', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(
      AA_TEXT,
    );
  });

  it.each(nonTextPairs)('%s sobre %s cumple 3:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(
      AA_NON_TEXT,
    );
  });

  it('mintStrong no sirve como texto (por eso nunca es texto)', () => {
    expect(contrastRatio(colors.mintStrong, colors.mint)).toBeLessThan(AA_TEXT);
  });
});
