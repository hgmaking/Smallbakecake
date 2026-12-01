import { chooseWholeEggs, EGG_SIZES } from './eggs';

describe('chooseWholeEggs', () => {
  it('always gives a whole number of eggs, at least one', () => {
    const choice = chooseWholeEggs(20, EGG_SIZES);
    expect(choice.count).toBe(1);
    expect(Number.isInteger(choice.count)).toBe(true);
  });

  it('picks the size that lands closest when any size will do', () => {
    // 117g of egg: 2 large (120g) beats 2 medium (104g) and 2 very large (136g).
    expect(chooseWholeEggs(117, EGG_SIZES)).toMatchObject({ count: 2, size: 'large' });
  });

  it('sticks to the baker’s own egg size when given', () => {
    expect(chooseWholeEggs(117, ['medium'])).toMatchObject({ count: 2, size: 'medium' });
  });

  it('reports how far the eggs are from ideal', () => {
    expect(chooseWholeEggs(100, ['medium']).deviation).toBeCloseTo(0.04);
  });
});
