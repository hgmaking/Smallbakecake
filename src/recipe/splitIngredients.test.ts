import { splitIngredients } from './splitIngredients';

const row = (name: string, quantity: string, unit: string) => ({ name, quantity, unit });

describe('splitIngredients', () => {
  it('splits a Victoria sponge list written with grams and ounces', () => {
    const result = splitIngredients(`Ingredients
For the sponge:
225g (8oz) butter, softened
225g/8oz caster sugar
4 large eggs
225g (8oz) self-raising flour
2 level tsp baking powder

For the filling
4 tbsp raspberry jam
icing sugar, to dust`);
    expect(result.rows).toEqual([
      row('butter, softened', '225', 'g'),
      row('caster sugar', '225', 'g'),
      row('eggs', '4', 'egg'),
      row('self-raising flour', '225', 'g'),
      row('baking powder', '2', 'tsp'),
      row('raspberry jam', '4', 'tbsp'),
      row('icing sugar, to dust', '', 'none'),
    ]);
    expect(result.eggSize).toBe('large');
  });

  it('splits a loaf cake list with bullets, fractions and spelled-out units', () => {
    const { rows } = splitIngredients(`• 175 grams light muscovado sugar
• 2 medium free-range eggs, beaten
• 1½ teaspoons ground cinnamon
• ½ tsp bicarbonate of soda
• 1 1/2 tablespoons milk
• 3 ripe bananas, mashed
• 100ml sunflower oil
• a pinch of salt
• zest of 1 lemon`);
    expect(rows).toEqual([
      row('light muscovado sugar', '175', 'g'),
      row('free-range eggs, beaten', '2', 'egg'),
      row('ground cinnamon', '1.5', 'tsp'),
      row('bicarbonate of soda', '0.5', 'tsp'),
      row('milk', '1.5', 'tbsp'),
      row('ripe bananas, mashed', '3', 'whole'),
      row('sunflower oil', '100', 'ml'),
      row('a pinch of salt', '', 'none'),
      row('zest of 1 lemon', '', 'none'),
    ]);
  });

  it('reads ounces, pounds, fluid ounces and kilos', () => {
    const { rows } = splitIngredients('8 oz plain flour\n1 lb sultanas\n5 fl oz milk\n1.5kg strong flour\n1 litre water');
    expect(rows).toEqual([
      row('plain flour', '8', 'oz'),
      row('sultanas', '1', 'lb'),
      row('milk', '5', 'floz'),
      row('strong flour', '1.5', 'kg'),
      row('water', '1', 'l'),
    ]);
  });

  it('uses the first number of a range', () => {
    expect(splitIngredients('2-3 tbsp milk').rows).toEqual([row('milk', '2', 'tbsp')]);
    expect(splitIngredients('2 to 3 tbsp milk').rows).toEqual([row('milk', '2', 'tbsp')]);
  });

  it('reads an amount written after the ingredient', () => {
    expect(splitIngredients('Butter, 225g\nCaster sugar 200 g').rows).toEqual([
      row('Butter', '225', 'g'),
      row('Caster sugar', '200', 'g'),
    ]);
  });

  it('removes numbering and checkboxes', () => {
    expect(splitIngredients('1. 100g butter\n2) 2 eggs\n▢ 50g cocoa powder').rows).toEqual([
      row('butter', '100', 'g'),
      row('eggs', '2', 'egg'),
      row('cocoa powder', '50', 'g'),
    ]);
  });

  it('keeps egg yolks as a count, not whole eggs', () => {
    expect(splitIngredients('2 egg yolks').rows).toEqual([row('egg yolks', '2', 'whole')]);
  });

  it('marks cups for checking instead of guessing', () => {
    const [cups] = splitIngredients('1 cup plain flour').rows;
    expect(cups.name).toBe('1 cup plain flour');
    expect(cups.quantity).toBe('');
    expect(cups.problem).toMatch(/cups/i);
  });

  it('marks an amount with no ingredient', () => {
    const [bare] = splitIngredients('225g').rows;
    expect(bare.problem).toBeTruthy();
    expect(bare.name).toBe('225g');
  });

  it('never drops a line', () => {
    const lines = ['225g butter', 'something odd 3 ways', '1 cup sugar', 'vanilla extract'];
    expect(splitIngredients(lines.join('\n')).rows).toHaveLength(4);
  });

  it('ignores blank lines and returns nothing for empty text', () => {
    expect(splitIngredients('\n  \n').rows).toEqual([]);
  });
});
