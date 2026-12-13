import { FOOD_ART_KINDS, foodArtFor, mealArtFor, type FoodArtKind } from '../foodArt';

describe('foodArt', () => {
  it('exports FOOD_ART_KINDS array', () => {
    expect(FOOD_ART_KINDS).toBeDefined();
    expect(Array.isArray(FOOD_ART_KINDS)).toBe(true);
    expect(FOOD_ART_KINDS.length).toBeGreaterThan(0);
  });

  it('FOOD_ART_KINDS contains expected kinds', () => {
    expect(FOOD_ART_KINDS).toContain('plate');
    expect(FOOD_ART_KINDS).toContain('rice');
    expect(FOOD_ART_KINDS).toContain('beans');
    expect(FOOD_ART_KINDS).toContain('chicken');
    expect(FOOD_ART_KINDS).toContain('fish');
    expect(FOOD_ART_KINDS).toContain('meat');
    expect(FOOD_ART_KINDS).toContain('salad');
    expect(FOOD_ART_KINDS).toContain('viveres');
    expect(FOOD_ART_KINDS).toContain('tostones');
    expect(FOOD_ART_KINDS).toContain('fruit');
    expect(FOOD_ART_KINDS).toContain('soup');
    expect(FOOD_ART_KINDS).toContain('bread');
    expect(FOOD_ART_KINDS).toContain('dairy');
    expect(FOOD_ART_KINDS).toContain('drink');
    expect(FOOD_ART_KINDS).toContain('coffee');
    expect(FOOD_ART_KINDS).toContain('sweet');
    expect(FOOD_ART_KINDS).toContain('oil');
  });

  describe('foodArtFor', () => {
    it('returns plate for unknown food', () => {
      const result = foodArtFor({ name: 'Unknown Food' });
      expect(result).toBe('plate');
    });

    it('matches drinks by name', () => {
      expect(foodArtFor({ name: 'Jugo de naranja' })).toBe('drink');
      expect(foodArtFor({ name: 'Batido de fresa' })).toBe('drink');
      expect(foodArtFor({ name: 'Agua de coco' })).toBe('drink');
      expect(foodArtFor({ name: 'Leche de almendras' })).toBe('drink');
    });

    it('matches bread', () => {
      expect(foodArtFor({ name: 'Pan con queso' })).toBe('bread');
      expect(foodArtFor({ name: 'Pan de ajo' })).toBe('bread');
    });

    it('matches sweet', () => {
      expect(foodArtFor({ name: 'Azúcar blanca' })).toBe('sweet');
      expect(foodArtFor({ name: 'Dulce de leche' })).toBe('sweet');
      expect(foodArtFor({ name: 'Arroz con leche' })).toBe('sweet');
    });

    it('matches soup', () => {
      expect(foodArtFor({ name: 'Sancocho' })).toBe('soup');
      expect(foodArtFor({ name: 'Asopao de pollo' })).toBe('soup');
      expect(foodArtFor({ name: 'Crema de auyama' })).toBe('soup');
    });

    it('matches oats', () => {
      expect(foodArtFor({ name: 'Avena' })).toBe('oats');
      expect(foodArtFor({ name: 'Granola' })).toBe('oats');
    });

    it('matches tostones', () => {
      expect(foodArtFor({ name: 'Tostones' })).toBe('tostones');
      expect(foodArtFor({ name: 'Plátano frito' })).toBe('tostones');
    });

    it('matches viveres', () => {
      expect(foodArtFor({ name: 'Mangu' })).toBe('viveres');
      expect(foodArtFor({ name: 'Yuca' })).toBe('viveres');
      expect(foodArtFor({ name: 'Papa' })).toBe('viveres');
    });

    it('matches friedEgg', () => {
      expect(foodArtFor({ name: 'Huevos fritos' })).toBe('friedEgg');
    });

    it('matches scrambledEgg', () => {
      expect(foodArtFor({ name: 'Huevos revueltos' })).toBe('scrambledEgg');
      expect(foodArtFor({ name: 'Tortilla de huevo' })).toBe('scrambledEgg');
    });

    it('matches eggs', () => {
      expect(foodArtFor({ name: 'Huevos' })).toBe('eggs');
    });

    it('matches oil', () => {
      expect(foodArtFor({ name: 'Aceite de oliva' })).toBe('oil');
      expect(foodArtFor({ name: 'Mantequilla' })).toBe('oil');
    });

    it('matches plate for mixed dishes', () => {
      expect(foodArtFor({ name: 'Moro de habichuelas' })).toBe('plate');
      expect(foodArtFor({ name: 'Locrio de pollo' })).toBe('plate');
      expect(foodArtFor({ name: 'Pizza' })).toBe('plate');
      expect(foodArtFor({ name: 'Hamburguesa' })).toBe('plate');
    });

    it('matches chicken', () => {
      expect(foodArtFor({ name: 'Pollo guisado' })).toBe('chicken');
      expect(foodArtFor({ name: 'Pechuga' })).toBe('chicken');
    });

    it('matches fish', () => {
      expect(foodArtFor({ name: 'Pescado frito' })).toBe('fish');
      expect(foodArtFor({ name: 'Camarones guisados' })).toBe('fish');
    });

    it('matches meat', () => {
      expect(foodArtFor({ name: 'Res guisada' })).toBe('meat');
      expect(foodArtFor({ name: 'Cerdo guisado' })).toBe('meat');
    });

    it('matches beans', () => {
      expect(foodArtFor({ name: 'Habichuelas guisadas' })).toBe('beans');
      expect(foodArtFor({ name: 'Frijoles refritos' })).toBe('beans');
    });

    it('matches rice', () => {
      expect(foodArtFor({ name: 'Arroz blanco' })).toBe('rice');
      expect(foodArtFor({ name: 'Concon' })).toBe('rice');
    });

    it('matches salad', () => {
      expect(foodArtFor({ name: 'Ensalada verde' })).toBe('salad');
      expect(foodArtFor({ name: 'Lechuga y tomate' })).toBe('salad');
    });

    it('matches coffee', () => {
      expect(foodArtFor({ name: 'Café con leche' })).toBe('coffee');
    });

    it('matches drink', () => {
      expect(foodArtFor({ name: 'Morir soñando' })).toBe('drink');
      expect(foodArtFor({ name: 'Cerveza' })).toBe('drink');
    });

    it('matches dairy', () => {
      expect(foodArtFor({ name: 'Leche' })).toBe('dairy');
      expect(foodArtFor({ name: 'Yogur' })).toBe('dairy');
      expect(foodArtFor({ name: 'Queso' })).toBe('dairy');
    });

    it('matches bread', () => {
      expect(foodArtFor({ name: 'Pan' })).toBe('bread');
      expect(foodArtFor({ name: 'Tortillas' })).toBe('bread');
    });

    it('matches fruit', () => {
      expect(foodArtFor({ name: 'Mango' })).toBe('fruit');
      expect(foodArtFor({ name: 'Piña' })).toBe('fruit');
    });

    it('uses group as fallback', () => {
      expect(foodArtFor({ name: 'Unknown', group: 'protein' })).toBe('meat');
      expect(foodArtFor({ name: 'Unknown', group: 'dairy' })).toBe('dairy');
      expect(foodArtFor({ name: 'Unknown', group: 'veg' })).toBe('salad');
      expect(foodArtFor({ name: 'Unknown', group: 'fruit' })).toBe('fruit');
      expect(foodArtFor({ name: 'Unknown', group: 'starch' })).toBe('viveres');
      expect(foodArtFor({ name: 'Unknown', group: 'treat' })).toBe('sweet');
      expect(foodArtFor({ name: 'Unknown', group: 'drink' })).toBe('drink');
      expect(foodArtFor({ name: 'Unknown', group: 'mixed' })).toBe('plate');
    });
  });

  describe('mealArtFor', () => {
    it('returns plate for empty entries', () => {
      expect(mealArtFor([])).toBe('plate');
    });

    it('returns art of highest kcal entry', () => {
      const entries = [
        { name: 'Arroz', kcal: 200 },
        { name: 'Pollo', kcal: 300 },
        { name: 'Ensalada', kcal: 50 },
      ];
      // Pollo has most kcal -> chicken
      expect(mealArtFor(entries)).toBe('chicken');
    });

    it('handles single entry', () => {
      expect(mealArtFor([{ name: 'Mango', kcal: 100 }])).toBe('fruit');
    });
  });
});