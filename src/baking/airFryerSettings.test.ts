import { checkFromMinutes, suggestMinutes, suggestTemperatureC } from './airFryerSettings';

describe('air fryer settings', () => {
  it('always takes 20°C off the fan oven temperature', () => {
    expect(suggestTemperatureC(160)).toBe(140);
    expect(suggestTemperatureC(140)).toBe(120);
    expect(suggestTemperatureC(170)).toBe(150);
  });

  it('rounds to the 5°C steps air fryers use', () => {
    expect(suggestTemperatureC(172)).toBe(150);
    expect(suggestTemperatureC(173)).toBe(155);
  });

  it('always takes 10 minutes off the baking time', () => {
    expect(suggestMinutes(25)).toBe(15);
    expect(suggestMinutes(60)).toBe(50);
  });

  it('only allows opening the drawer in the final 5 minutes', () => {
    expect(checkFromMinutes(15)).toBe(10);
    expect(checkFromMinutes(50)).toBe(45);
  });
});
