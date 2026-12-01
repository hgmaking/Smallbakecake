import { formatNumber, toKitchenAmount } from './amounts';

describe('toKitchenAmount', () => {
  it.each([
    [37.4, 'g', '37g'],
    [116.7, 'g', '115g'],
    [0.3, 'g', 'A pinch'],
    [0.2, 'l', '200ml'],
    [0.25, 'kg', '250g'],
    [0.04, 'tsp', 'A pinch'],
    [0.15, 'tsp', '⅛ tsp'],
    [0.3, 'tsp', '¼ tsp'],
    [0.667, 'tsp', '¾ tsp'],
    [1.6, 'tsp', '1½ tsp'],
    [3, 'tsp', '1 tbsp'],
    [1.5, 'tbsp', '1½ tbsp'],
    [4.4, 'tsp', '1½ tbsp'],
    [2.9, 'tsp', '1 tbsp'],
    [0.3, 'whole', '½'],
    [1.2, 'whole', '1'],
  ] as const)('%s %s → %s', (quantity, unit, text) => {
    expect(toKitchenAmount(quantity, unit).text).toBe(text);
  });

  it('refuses eggs, which are rounded separately', () => {
    expect(() => toKitchenAmount(2, 'egg')).toThrow();
  });
});

describe('formatNumber', () => {
  it.each([
    [2, '2'],
    [0.25, '¼'],
    [1.5, '1½'],
    [2.75, '2¾'],
    [0.125, '⅛'],
  ])('%s → %s', (n, text) => {
    expect(formatNumber(n)).toBe(text);
  });
});
