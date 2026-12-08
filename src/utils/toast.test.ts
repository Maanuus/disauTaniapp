import { hideToast, showToast } from './toast';

describe('showToast', () => {
  it('crea el primer aviso con id 1', () => {
    expect(showToast(null, { message: 'Listo' })).toEqual({
      id: 1,
      message: 'Listo',
    });
  });

  it('reemplaza al aviso anterior con un id nuevo', () => {
    const first = showToast(null, { message: 'Uno', actionLabel: 'Deshacer' });
    const second = showToast(first, { message: 'Dos' });
    expect(second).toEqual({ id: 2, message: 'Dos' });
  });
});

describe('hideToast', () => {
  it('cierra el aviso con ese id', () => {
    const toast = showToast(null, { message: 'Listo' });
    expect(hideToast(toast, toast.id)).toBeNull();
  });

  it('ignora el cierre de un aviso ya reemplazado', () => {
    const first = showToast(null, { message: 'Uno' });
    const second = showToast(first, { message: 'Dos' });
    expect(hideToast(second, first.id)).toBe(second);
  });

  it('no falla sin aviso', () => {
    expect(hideToast(null, 1)).toBeNull();
  });
});
