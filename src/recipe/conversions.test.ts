import { toFanC, toMetric } from './conversions';

describe('toMetric', () => {
  it('converts ounces and pounds to grams', () => {
    expect(toMetric(8, 'oz').quantity).toBeCloseTo(226.8);
    expect(toMetric(8, 'oz').unit).toBe('g');
    expect(toMetric(1, 'lb')).toEqual({ quantity: 453.6, unit: 'g' });
  });

  it('converts fluid ounces to millilitres', () => {
    expect(toMetric(5, 'floz')).toEqual({ quantity: 142, unit: 'ml' });
  });

  it('keeps metric units, spoons and eggs as they are', () => {
    expect(toMetric(225, 'g')).toEqual({ quantity: 225, unit: 'g' });
    expect(toMetric(2, 'tbsp')).toEqual({ quantity: 2, unit: 'tbsp' });
    expect(toMetric(4, 'egg')).toEqual({ quantity: 4, unit: 'egg' });
  });
});

describe('toFanC', () => {
  it('keeps a fan temperature', () => {
    expect(toFanC(160, 'fan')).toBe(160);
  });

  it('takes 20°C off a conventional temperature', () => {
    expect(toFanC(180, 'conventional')).toBe(160);
  });

  it('converts °F, rounding to 5°C, then to fan', () => {
    // 350°F ≈ 177°C → 175°C → 155°C fan
    expect(toFanC(350, 'fahrenheit')).toBe(155);
  });

  it('converts gas marks', () => {
    expect(toFanC(4, 'gas')).toBe(160);
    expect(toFanC(12, 'gas')).toBeNull();
  });
});
