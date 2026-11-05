import { menuText, whatsappShareUrl } from '../menuShare';

describe('menu to WhatsApp', () => {
  it('lists foods with portions and no numbers about calories', () => {
    const t = menuText('Almuerzo de hoy', [{ name: 'Pollo guisado', servingLabel: '1 porción', quantity: 1 }, { name: 'Arroz blanco', servingLabel: '1 taza', quantity: 1.5 }], (q, s) => `${q} × ${s}`);
    expect(t).toBe('Almuerzo de hoy\n• Pollo guisado (1 porción)\n• Arroz blanco (1.5 × 1 taza)');
    expect(t).not.toMatch(/kcal|cal/i);
  });
  it('encodes the link and caps the length', () => {
    expect(whatsappShareUrl('Hola & adiós\n•')).toBe('https://wa.me/?text=Hola%20%26%20adi%C3%B3s%0A%E2%80%A2');
    expect(menuText('x', Array.from({ length: 300 }, () => ({ name: 'Mangú con huevo', servingLabel: '1 plato', quantity: 1 })), () => '').length).toBe(1500);
  });
});
