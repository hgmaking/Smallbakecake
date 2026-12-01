export type EggSize = 'medium' | 'large' | 'very large';

export const EGG_SIZES: readonly EggSize[] = ['medium', 'large', 'very large'];

/**
 * Typical weight of a UK egg out of its shell, in grams.
 * UK grading is by weight in the shell (medium 53–63g, large 63–73g,
 * very large 73g+); the shell is roughly 11% of that.
 * Assumption: to be checked against real eggs during test bakes.
 */
export const EGG_WEIGHT_G: Record<EggSize, number> = {
  medium: 52,
  large: 60,
  'very large': 68,
};

/** Assumed when a recipe doesn't say what size its eggs are. */
export const DEFAULT_RECIPE_EGG_SIZE: EggSize = 'medium';

export interface EggChoice {
  count: number;
  size: EggSize;
  /** Total egg weight in grams. */
  weightG: number;
  /** How far this is from the ideal egg weight: 0.1 means 10% more. */
  deviation: number;
}

/**
 * Picks a whole number of eggs closest to the ideal egg weight.
 * Only the sizes given are considered, so pass just the baker's size if
 * they told us, or every size to find the best fit.
 */
export function chooseWholeEggs(idealWeightG: number, sizes: readonly EggSize[]): EggChoice {
  if (sizes.length === 0) throw new Error('At least one egg size is needed');
  let best: EggChoice | undefined;
  for (const size of sizes) {
    const w = EGG_WEIGHT_G[size];
    const exact = idealWeightG / w;
    for (const count of new Set([Math.max(1, Math.floor(exact)), Math.max(1, Math.ceil(exact))])) {
      const weightG = count * w;
      const choice = { count, size, weightG, deviation: weightG / idealWeightG - 1 };
      if (!best || Math.abs(choice.deviation) < Math.abs(best.deviation) - 1e-9) best = choice;
    }
  }
  return best!;
}

export function describeEggs(choice: Pick<EggChoice, 'count' | 'size'>): string {
  return `${choice.count} ${choice.size} egg${choice.count === 1 ? '' : 's'}`;
}
