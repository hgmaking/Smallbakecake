import { scaleRecipe, type Ingredient } from './scaleRecipe';

const text = (result: ReturnType<typeof scaleRecipe>) =>
  Object.fromEntries(result.ingredients.map((i) => [i.name, i.amount.text]));

/** A classic Victoria sponge baked in one deep 20cm tin. */
const victoria4Eggs: Ingredient[] = [
  { name: 'butter', quantity: 225, unit: 'g' },
  { name: 'caster sugar', quantity: 225, unit: 'g' },
  { name: 'eggs', quantity: 4, unit: 'egg' },
  { name: 'self-raising flour', quantity: 225, unit: 'g' },
  { name: 'baking powder', quantity: 1, unit: 'tsp' },
  { name: 'milk', quantity: 2, unit: 'tbsp' },
];

/** A smaller 3-egg sponge for a 20cm tin. */
const sponge3Eggs: Ingredient[] = [
  { name: 'butter', quantity: 175, unit: 'g' },
  { name: 'caster sugar', quantity: 175, unit: 'g' },
  { name: 'eggs', quantity: 3, unit: 'egg' },
  { name: 'self-raising flour', quantity: 175, unit: 'g' },
  { name: 'baking powder', quantity: 1, unit: 'tsp' },
  { name: 'vanilla extract', quantity: 1, unit: 'tsp' },
];

const tin15 = { shape: 'round', diameterCm: 15 } as const;

describe('scaleRecipe', () => {
  it('scales a 20cm, 4-egg sponge to 15cm using the best whole eggs', () => {
    const result = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15 });
    // Ideal is (15/20)² = 0.5625 of the recipe: 117g of egg. 2 large eggs (120g) is closest.
    expect(result.idealFactor).toBeCloseTo(0.5625);
    expect(result.eggs).toMatchObject({ count: 2, size: 'large' });
    expect(result.withinTolerance).toBe(true);
    expect(result.suggestions).toEqual([]);
    expect(text(result)).toEqual({
      butter: '130g',
      'caster sugar': '130g',
      eggs: '2 large eggs',
      'self-raising flour': '130g',
      'baking powder': '½ tsp',
      milk: '1 tbsp',
    });
  });

  it('uses the baker’s egg size and stays within tolerance', () => {
    const result = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15, bakerEggSize: 'medium' });
    expect(result.eggs).toMatchObject({ count: 2, size: 'medium' });
    expect(result.deviation).toBeCloseTo(-0.111, 2);
    expect(result.withinTolerance).toBe(true);
    expect(text(result).butter).toBe('115g');
  });

  it('suggests a better egg size when the baker’s eggs don’t fit', () => {
    const result = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15, bakerEggSize: 'very large' });
    expect(result.withinTolerance).toBe(false);
    expect(result.suggestions[0]).toMatchObject({
      kind: 'egg-size',
      message: '2 large eggs would suit this tin better.',
    });
  });

  it('suggests a tin size when no whole number of eggs fits', () => {
    // A 3-egg recipe in a 15cm tin needs 1.7 medium eggs. 2 medium makes 18% too much.
    const result = scaleRecipe({ ingredients: sponge3Eggs, targetTin: tin15 });
    expect(result.eggs).toMatchObject({ count: 2, size: 'medium' });
    expect(result.deviation).toBeCloseTo(0.185, 2);
    expect(result.withinTolerance).toBe(false);
    expect(result.suggestions).toContainEqual(
      expect.objectContaining({ kind: 'tin-size', diameterCm: 16 }),
    );
    expect(text(result)['vanilla extract']).toBe('¾ tsp');
  });

  it('scales recipes without eggs exactly', () => {
    const result = scaleRecipe({
      ingredients: [
        { name: 'flour', quantity: 200, unit: 'g' },
        { name: 'oil', quantity: 100, unit: 'ml' },
      ],
      targetTin: { shape: 'square', sideCm: 10 },
      sourceTin: { shape: 'square', sideCm: 20 },
    });
    expect(result.factor).toBeCloseTo(0.25);
    expect(result.eggs).toBeNull();
    expect(text(result)).toEqual({ flour: '50g', oil: '25ml' });
  });

  it('scales from a loaf tin to a smaller loaf tin', () => {
    const result = scaleRecipe({
      ingredients: [
        { name: 'flour', quantity: 220, unit: 'g' },
        { name: 'eggs', quantity: 2, unit: 'egg' },
      ],
      sourceTin: { shape: 'rectangle', lengthCm: 21, widthCm: 11 },
      targetTin: { shape: 'rectangle', lengthCm: 15, widthCm: 10, depthCm: 10 },
    });
    // 150 / 231 = 0.649 of the recipe: 67.5g of egg, so 1 very large egg (68g) is closest.
    expect(result.idealFactor).toBeCloseTo(0.649, 2);
    expect(result.eggs).toMatchObject({ count: 1, size: 'very large' });
    expect(result.withinTolerance).toBe(true);
  });

  it('uses less batter when the new tin is too shallow, and warns if it is still too full', () => {
    const result = scaleRecipe({
      ingredients: sponge3Eggs,
      targetTin: { ...tin15, depthCm: 3 },
      bakerEggSize: 'medium',
    });
    // Only 2cm of batter fits. 2 medium eggs makes about 2.6cm, so warn.
    expect(result.idealFactor).toBeLessThan(0.5625);
    expect(result.batter.maxDepthCm).toBeCloseTo(2);
    expect(result.suggestions.map((s) => s.kind)).toContain('too-deep');
  });

  it('assumes a 20cm round tin when the recipe doesn’t say', () => {
    const withDefault = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15 });
    const explicit = scaleRecipe({
      ingredients: victoria4Eggs,
      targetTin: tin15,
      sourceTin: { shape: 'round', diameterCm: 20 },
    });
    expect(withDefault.factor).toBe(explicit.factor);
  });
});

describe('recipes for more than one tin', () => {
  it('counts both tins of a sandwich cake', () => {
    const one = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15 });
    const two = scaleRecipe({ ingredients: victoria4Eggs, targetTin: tin15, sourceTinCount: 2 });
    expect(two.idealFactor).toBeCloseTo(one.idealFactor / 2);
  });
});

describe('owner’s hand-scaled bakes (to fill in)', () => {
  it.todo('15cm round Victoria sponge matches the hand-scaled amounts');
  it.todo('15cm round genoise matches the hand-scaled amounts');
  it.todo('10 × 10 × 15cm loaf matches the hand-scaled amounts');
});
