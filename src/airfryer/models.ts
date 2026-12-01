/**
 * Usable space inside an air fryer drawer or basket, in centimetres.
 * Height is measured from where the tin will sit up to the heating element.
 */
export interface Drawer {
  widthCm: number;
  lengthCm: number;
  heightCm: number;
}

export interface AirFryerModel {
  id: string;
  brand: string;
  name: string;
  /** Some models have more than one drawer; this is the size of one. */
  drawer: Drawer;
  /** Where the measurements came from, so they can be checked later. */
  source: string;
}

/**
 * Starter list of models. Manufacturers rarely publish inside measurements,
 * so each entry is measured by hand (see PRD assumption 3).
 */
export const AIR_FRYER_MODELS: readonly AirFryerModel[] = [
  {
    id: 'ninja-double-stack-pro',
    brand: 'Ninja',
    name: 'Double Stack Pro',
    drawer: { widthCm: 18, lengthCm: 21.5, heightCm: 12.5 },
    source: 'Measured by the product owner, December 2026',
  },
];

export function findModel(id: string): AirFryerModel | undefined {
  return AIR_FRYER_MODELS.find((m) => m.id === id);
}
