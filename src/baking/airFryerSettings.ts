/**
 * Air fryer settings from a recipe's oven settings, using the product
 * owner's rules from their own bakes:
 * - temperature: 20°C below the fan oven temperature (160°C → 140°C, 140°C → 120°C)
 * - time: 10 minutes less than the recipe
 * - only open the drawer in the final 5 minutes
 *
 * Recipes that only give a conventional temperature are taken as 20°C
 * hotter than fan, the usual UK conversion.
 */

export const AIR_FRYER_REDUCTION_C = 20;
export const FAN_REDUCTION_C = 20;
export const TIME_REDUCTION_MIN = 10;
export const CHECK_WINDOW_MIN = 5;
/** Shortest bake we'll suggest, so very short recipes still get a sensible check window. */
export const MIN_BAKE_MIN = 10;

export interface OvenSettings {
  temperatureC: number;
  /** True if temperatureC is for a fan oven. */
  fan: boolean;
  minutes: number;
}

export interface AirFryerSettings {
  temperatureC: number;
  minutes: number;
  /** Don't open the drawer before this many minutes. */
  checkFromMinutes: number;
  /** True if the time was raised to the minimum. */
  raisedToMinimum: boolean;
}

export function airFryerSettings(oven: OvenSettings): AirFryerSettings {
  const fanC = oven.fan ? oven.temperatureC : oven.temperatureC - FAN_REDUCTION_C;
  const temperatureC = Math.round((fanC - AIR_FRYER_REDUCTION_C) / 5) * 5;
  const reduced = Math.round(oven.minutes) - TIME_REDUCTION_MIN;
  const minutes = Math.max(MIN_BAKE_MIN, reduced);
  return {
    temperatureC,
    minutes,
    checkFromMinutes: minutes - CHECK_WINDOW_MIN,
    raisedToMinimum: reduced < MIN_BAKE_MIN,
  };
}

/** Signs a sponge or loaf cake is baked. */
export const DONE_WHEN =
  'It’s golden, springs back when pressed lightly in the middle, and a skewer pushed into the centre comes out clean.';
