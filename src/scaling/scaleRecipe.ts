import { toKitchenAmount, type KitchenAmount, type Unit } from './amounts';
import {
  chooseWholeEggs,
  DEFAULT_RECIPE_EGG_SIZE,
  describeEggs,
  EGG_SIZES,
  EGG_WEIGHT_G,
  type EggChoice,
  type EggSize,
} from './eggs';
import {
  baseAreaCm2,
  DEFAULT_SOURCE_TIN,
  MAX_FILL_FRACTION,
  roundDiameterForArea,
  type Tin,
} from './tins';

/** Batter can be this far from the ideal amount for the tin and still bake well (assumption, see PRD). */
export const BATTER_TOLERANCE = 0.15;

export interface Ingredient {
  name: string;
  quantity: number;
  unit: Unit;
}

export interface ScaleInput {
  ingredients: Ingredient[];
  /** The tin the recipe was written for. Defaults to a 20cm round tin. */
  sourceTin?: Tin;
  /** How many of the source tin the recipe uses, e.g. 2 for a sandwich cake. Defaults to 1. */
  sourceTinCount?: number;
  targetTin: Tin;
  /** Egg size the recipe was written for. Defaults to medium. */
  recipeEggSize?: EggSize;
  /** Egg size the baker has, if they told us. */
  bakerEggSize?: EggSize;
}

export interface ScaledIngredient {
  name: string;
  amount: KitchenAmount;
}

export type Suggestion =
  | { kind: 'egg-size'; eggs: EggChoice; message: string }
  | { kind: 'tin-size'; diameterCm?: number; message: string }
  | { kind: 'too-deep'; message: string };

export interface ScaleResult {
  /** Scale that would fill the target tin perfectly. */
  idealFactor: number;
  /** Scale actually used, after rounding to whole eggs. */
  factor: number;
  eggs: EggChoice | null;
  /** How far the batter is from the ideal amount: 0.1 means 10% more. */
  deviation: number;
  withinTolerance: boolean;
  ingredients: ScaledIngredient[];
  batter: {
    /** Rough batter volume, treating 1g of batter as about 1ml. */
    volumeMl: number;
    depthCm: number;
    maxDepthCm: number | null;
  };
  suggestions: Suggestion[];
}

export function scaleRecipe(input: ScaleInput): ScaleResult {
  const sourceTin = input.sourceTin ?? DEFAULT_SOURCE_TIN;
  const recipeEggSize = input.recipeEggSize ?? DEFAULT_RECIPE_EGG_SIZE;
  const sourceArea = baseAreaCm2(sourceTin) * (input.sourceTinCount ?? 1);
  const targetArea = baseAreaCm2(input.targetTin);

  const eggCount = input.ingredients
    .filter((i) => i.unit === 'egg')
    .reduce((sum, i) => sum + i.quantity, 0);
  const sourceEggWeight = eggCount * EGG_WEIGHT_G[recipeEggSize];
  const sourceBatterMl = estimateBatterMl(input.ingredients, sourceEggWeight);

  // Same batter depth as the original, unless the new tin is too shallow for it.
  let idealFactor = targetArea / sourceArea;
  const maxDepthCm = input.targetTin.depthCm ? input.targetTin.depthCm * MAX_FILL_FRACTION : null;
  if (maxDepthCm !== null && sourceBatterMl > 0) {
    const maxFactor = (maxDepthCm * targetArea) / sourceBatterMl;
    idealFactor = Math.min(idealFactor, maxFactor);
  }

  let eggs: EggChoice | null = null;
  let factor = idealFactor;
  if (sourceEggWeight > 0) {
    const sizes = input.bakerEggSize ? [input.bakerEggSize] : EGG_SIZES;
    eggs = chooseWholeEggs(sourceEggWeight * idealFactor, sizes);
    factor = eggs.weightG / sourceEggWeight;
  }
  const deviation = factor / idealFactor - 1;
  const withinTolerance = Math.abs(deviation) <= BATTER_TOLERANCE;

  const ingredients: ScaledIngredient[] = [];
  let eggsListed = false;
  for (const ingredient of input.ingredients) {
    if (ingredient.unit === 'egg') {
      if (eggs && !eggsListed) {
        ingredients.push({
          name: ingredient.name,
          amount: { quantity: eggs.count, unit: 'egg', text: describeEggs(eggs) },
        });
        eggsListed = true;
      }
      continue;
    }
    ingredients.push({
      name: ingredient.name,
      amount: toKitchenAmount(ingredient.quantity * factor, ingredient.unit),
    });
  }

  const volumeMl = sourceBatterMl * factor;
  const depthCm = volumeMl / targetArea;
  const suggestions: Suggestion[] = [];

  if (!withinTolerance) {
    if (input.bakerEggSize && sourceEggWeight > 0) {
      const anySize = chooseWholeEggs(sourceEggWeight * idealFactor, EGG_SIZES);
      if (Math.abs(anySize.deviation) <= BATTER_TOLERANCE && anySize.size !== input.bakerEggSize) {
        suggestions.push({
          kind: 'egg-size',
          eggs: anySize,
          message: `${capitalise(describeEggs(anySize))} would suit this tin better.`,
        });
      }
    }
    const more = deviation > 0;
    const percent = Math.round(Math.abs(deviation) * 100);
    const message = `This makes about ${percent}% ${more ? 'more' : 'less'} batter than your tin is designed for.`;
    if (input.targetTin.shape === 'round') {
      const diameterCm = Math.round(roundDiameterForArea(targetArea * (1 + deviation)));
      suggestions.push({
        kind: 'tin-size',
        diameterCm,
        message: `${message} A ${diameterCm}cm round tin would fit it better.`,
      });
    } else {
      suggestions.push({
        kind: 'tin-size',
        message: `${message} A slightly ${more ? 'larger' : 'smaller'} tin would fit it better.`,
      });
    }
  }

  if (maxDepthCm !== null && depthCm > maxDepthCm + 0.05) {
    suggestions.push({
      kind: 'too-deep',
      message: `The batter would be about ${round1(depthCm)}cm deep, which is too full for a ${input.targetTin.depthCm}cm deep tin to rise without spilling.`,
    });
  }

  return {
    idealFactor,
    factor,
    eggs,
    deviation,
    withinTolerance,
    ingredients,
    batter: { volumeMl, depthCm, maxDepthCm },
    suggestions,
  };
}

/** Weights and liquids add up to roughly the batter volume; spoons and whole items are ignored. */
function estimateBatterMl(ingredients: Ingredient[], eggWeightG: number): number {
  let total = eggWeightG;
  for (const { quantity, unit } of ingredients) {
    if (unit === 'g' || unit === 'ml') total += quantity;
    else if (unit === 'kg' || unit === 'l') total += quantity * 1000;
  }
  return total;
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
