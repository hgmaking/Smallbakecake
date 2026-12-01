/**
 * Air fryer settings from a recipe's oven settings, using the product
 * owner's rules from their own bakes:
 * - temperature: always the fan oven temperature minus 20°C
 *   (160°C fan → 140°C, 140°C fan → 120°C)
 * - time: always 10 minutes less than the recipe
 * - only open the drawer in the final 5 minutes
 *
 * The recipe reader gives the fan temperature; when a recipe only states a
 * conventional temperature, it subtracts 20°C to get fan first.
 */

export const AIR_FRYER_REDUCTION_C = 20;
export const TIME_REDUCTION_MIN = 10;
export const CHECK_WINDOW_MIN = 5;

/** Suggested air fryer temperature, rounded to the 5°C steps air fryers use. */
export function suggestTemperatureC(fanOvenC: number): number {
  return Math.round((fanOvenC - AIR_FRYER_REDUCTION_C) / 5) * 5;
}

/** Suggested air fryer time in minutes. */
export function suggestMinutes(recipeMinutes: number): number {
  return Math.round(recipeMinutes) - TIME_REDUCTION_MIN;
}

/** When the drawer may first be opened: the final 5 minutes. */
export function checkFromMinutes(minutes: number): number {
  return Math.max(0, minutes - CHECK_WINDOW_MIN);
}

export interface AirFryerSettings {
  temperatureC: number;
  minutes: number;
}

/** Signs a sponge or loaf cake is baked. */
export const DONE_WHEN =
  'It’s golden, springs back when pressed lightly in the middle, and a skewer pushed into the centre comes out clean.';
