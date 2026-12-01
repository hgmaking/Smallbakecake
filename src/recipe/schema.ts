import { z } from 'zod';

/**
 * What the recipe reader returns. Shared by the server function (which
 * asks Claude for exactly this shape) and the app (which shows it to the
 * baker to check before anything is scaled).
 */
export const ParsedRecipeSchema = z.object({
  isRecipe: z
    .boolean()
    .describe('False if the input is not a recipe for a cake or bake, or cannot be read.'),
  title: z.string().describe('The recipe name, or an empty string if none is given.'),
  ingredients: z.array(
    z.object({
      name: z.string().describe('Short ingredient name, e.g. "unsalted butter, softened".'),
      quantity: z
        .number()
        .nullable()
        .describe('Amount in the given unit; null when no amount is given ("to taste", "for dusting").'),
      unit: z
        .enum(['g', 'ml', 'tsp', 'tbsp', 'whole', 'egg'])
        .nullable()
        .describe('null only when quantity is null.'),
      originalText: z.string().describe('The ingredient line exactly as written in the recipe.'),
    }),
  ),
  sourceTin: z.object({
    shape: z.enum(['round', 'square', 'rectangle', 'unknown']),
    diameterCm: z.number().nullable(),
    sideCm: z.number().nullable(),
    lengthCm: z.number().nullable(),
    widthCm: z.number().nullable(),
    count: z
      .number()
      .describe('How many tins the recipe uses, e.g. 2 for a sandwich cake baked in two tins. 1 if unknown.'),
  }),
  eggSize: z.enum(['medium', 'large', 'very large', 'unknown']),
  fanOvenTemperatureC: z
    .number()
    .nullable()
    .describe(
      'The fan oven temperature in °C. If the recipe only gives a conventional temperature, subtract 20°C. Convert °F and gas marks. Null if no temperature is given.',
    ),
  bakeMinutes: z.number().nullable().describe('Longest stated baking time in minutes.'),
  method: z.array(z.string()).describe('The method steps, in order, as written.'),
  conversions: z
    .array(z.string())
    .describe('Plain-English notes of anything converted or assumed, e.g. "Converted 6oz butter to 170g".'),
});

export type ParsedRecipe = z.infer<typeof ParsedRecipeSchema>;
export type ParsedIngredient = ParsedRecipe['ingredients'][number];

/** What the app sends to the server function. */
export type RecipeSource =
  | { kind: 'text'; text: string }
  | { kind: 'url'; url: string }
  | { kind: 'image'; mediaType: 'image/jpeg' | 'image/png' | 'image/webp'; data: string };

export type ParseRecipeResponse = { ok: true; recipe: ParsedRecipe } | { ok: false; message: string };
