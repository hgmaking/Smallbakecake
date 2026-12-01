import { baseAreaCm2, describeTin, inchesToCm, roundDiameterForArea } from './tins';

describe('tins', () => {
  it('works out base areas for each shape', () => {
    expect(baseAreaCm2({ shape: 'round', diameterCm: 20 })).toBeCloseTo(314.16, 1);
    expect(baseAreaCm2({ shape: 'square', sideCm: 15 })).toBe(225);
    expect(baseAreaCm2({ shape: 'rectangle', lengthCm: 15, widthCm: 10 })).toBe(150);
  });

  it('converts inches, since many tins are sold in inches', () => {
    expect(inchesToCm(6)).toBeCloseTo(15.24);
  });

  it('finds the round tin for an area', () => {
    expect(roundDiameterForArea(baseAreaCm2({ shape: 'round', diameterCm: 15 }))).toBeCloseTo(15);
  });

  it('describes tins in cm with inches alongside', () => {
    expect(describeTin({ shape: 'round', diameterCm: 15 })).toBe('15cm (6in) round');
    expect(describeTin({ shape: 'rectangle', lengthCm: 15, widthCm: 10 })).toBe(
      '15 × 10cm (6 × 4in) rectangle',
    );
  });
});
