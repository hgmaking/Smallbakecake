import { airFryerSettings } from './airFryerSettings';

describe('airFryerSettings', () => {
  it('follows the owner’s rules for fan temperatures', () => {
    expect(airFryerSettings({ temperatureC: 160, fan: true, minutes: 25 })).toEqual({
      temperatureC: 140,
      minutes: 15,
      checkFromMinutes: 10,
      raisedToMinimum: false,
    });
    expect(airFryerSettings({ temperatureC: 140, fan: true, minutes: 60 }).temperatureC).toBe(120);
  });

  it('converts a conventional temperature to fan first', () => {
    // 180°C conventional = 160°C fan → 140°C in the air fryer.
    expect(airFryerSettings({ temperatureC: 180, fan: false, minutes: 25 }).temperatureC).toBe(140);
  });

  it('rounds to the 5°C steps air fryers use', () => {
    expect(airFryerSettings({ temperatureC: 175, fan: true, minutes: 30 }).temperatureC).toBe(155);
    expect(airFryerSettings({ temperatureC: 172, fan: true, minutes: 30 }).temperatureC).toBe(150);
  });

  it('only allows opening the drawer in the final 5 minutes', () => {
    const s = airFryerSettings({ temperatureC: 160, fan: true, minutes: 50 });
    expect(s.minutes - s.checkFromMinutes).toBe(5);
  });

  it('never suggests less than 10 minutes', () => {
    expect(airFryerSettings({ temperatureC: 160, fan: true, minutes: 15 })).toMatchObject({
      minutes: 10,
      checkFromMinutes: 5,
      raisedToMinimum: true,
    });
  });
});
