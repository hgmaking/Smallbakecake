import { type Unit } from '../scaling/amounts';

/**
 * Simple, fixed rules for the units UK and US recipes use, so a baker can
 * type a recipe in as it's written. Cups aren't included: a cup of flour and
 * a cup of sugar weigh different amounts, so the baker is asked to check the
 * packet or weigh it instead.
 */

/** Units a baker can type an ingredient in. */
export type EntryUnit = Unit | 'oz' | 'lb' | 'floz';

const G_PER_OZ = 28.35;
const G_PER_LB = 453.6;
/** UK fluid ounce. */
const ML_PER_FL_OZ = 28.4;

/** Converts imperial amounts to grams or millilitres; other units are kept. */
export function toMetric(quantity: number, unit: EntryUnit): { quantity: number; unit: Unit } {
  switch (unit) {
    case 'oz':
      return { quantity: quantity * G_PER_OZ, unit: 'g' };
    case 'lb':
      return { quantity: quantity * G_PER_LB, unit: 'g' };
    case 'floz':
      return { quantity: quantity * ML_PER_FL_OZ, unit: 'ml' };
    default:
      return { quantity, unit };
  }
}

/** How the recipe gives its oven temperature. */
export type OvenScale = 'fan' | 'conventional' | 'fahrenheit' | 'gas';

/** Conventional oven °C for each gas mark. */
const GAS_MARK_C: Record<number, number> = {
  1: 140,
  2: 150,
  3: 170,
  4: 180,
  5: 190,
  6: 200,
  7: 220,
  8: 230,
  9: 240,
};

/** A fan oven runs about 20°C hotter than a conventional one. */
export const FAN_REDUCTION_C = 20;

/**
 * The fan oven temperature in °C, or null if the value can't be used
 * (for example, a gas mark that doesn't exist).
 * °F and gas marks are treated as conventional ovens, as recipes usually are.
 */
export function toFanC(value: number, scale: OvenScale): number | null {
  switch (scale) {
    case 'fan':
      return value;
    case 'conventional':
      return value - FAN_REDUCTION_C;
    case 'fahrenheit':
      return roundTo5(((value - 32) * 5) / 9) - FAN_REDUCTION_C;
    case 'gas': {
      const c = GAS_MARK_C[value];
      return c === undefined ? null : c - FAN_REDUCTION_C;
    }
  }
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}
