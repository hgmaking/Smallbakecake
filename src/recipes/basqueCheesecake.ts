import { type Tin } from '../scaling/tins';

/**
 * The bonus recipe, written and tested by the product owner in a
 * Ninja Double Stack Pro. Kept in step with docs/recipes/basque-cheesecake.md.
 */
export const BASQUE_CHEESECAKE = {
  title: 'Small Basque cheesecake',
  tin: { shape: 'round', diameterCm: 15, depthCm: 7.5 } as Tin,
  /** Space needed above the tin for the cheesecake to puff up. */
  headroomCm: 3,
  temperatureC: 200,
  minutes: '35–40',
  credit: {
    text: 'Inspired by Ravneet Gill’s Basque cheesecake in The Guardian',
    url: 'https://www.theguardian.com/food/2025/mar/03/ravneet-gills-recipe-for-basque-cheesecake',
  },
  ingredients: [
    { amount: '366g', name: 'full-fat cream cheese, at room temperature' },
    { amount: '169g', name: 'caster sugar' },
    { amount: '3', name: 'medium eggs' },
    { amount: '85g', name: 'soured cream' },
    { amount: '130g', name: 'double cream' },
    { amount: '20g', name: 'cornflour' },
    { amount: 'A pinch', name: 'of sea salt flakes' },
  ],
  method: [
    'Beat the cream cheese until soft, then beat in the sugar. Add the eggs one at a time, beating well after each.',
    'Stir the soured cream and double cream together. Mix the cornflour and salt, stir them into the creams, then beat everything into the cheese mixture.',
    'Line the tin with two sheets of baking paper laid in a cross, so they overhang the rim. The overhang lets you lift the cheesecake out. Pour in the mixture.',
    'Heat the air fryer at 200°C for a few minutes, then put the tin in and bake for 35–40 minutes.',
  ],
  doneWhen: 'The top is very dark and cracked, and the middle still wobbles.',
  serve: 'Serve warm, or let it cool completely and chill overnight. It’s even better the next day.',
} as const;
