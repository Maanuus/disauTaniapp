import { greeting } from './greeting';

describe('greeting', () => {
  it('says hello without a name', () => {
    expect(greeting()).toBe('Hola');
  });

  it('includes a trimmed name', () => {
    expect(greeting('  Ana ')).toBe('Hola, Ana');
  });

  it('ignores a blank name', () => {
    expect(greeting('   ')).toBe('Hola');
  });
});
