/** Cake tin shapes. All measurements are internal, in centimetres. */
export type Tin =
  | { shape: 'round'; diameterCm: number; depthCm?: number }
  | { shape: 'square'; sideCm: number; depthCm?: number }
  | { shape: 'rectangle'; lengthCm: number; widthCm: number; depthCm?: number };

/** Assumed when a recipe doesn't say what tin it was written for (see PRD). */
export const DEFAULT_SOURCE_TIN: Tin = { shape: 'round', diameterCm: 20 };

/**
 * How full a tin may be before baking. Sponges and loaf cakes rise, so the
 * batter should fill no more than about two-thirds of the tin.
 */
export const MAX_FILL_FRACTION = 2 / 3;

export const CM_PER_INCH = 2.54;

export function inchesToCm(inches: number): number {
  return inches * CM_PER_INCH;
}

export function baseAreaCm2(tin: Tin): number {
  switch (tin.shape) {
    case 'round':
      return Math.PI * (tin.diameterCm / 2) ** 2;
    case 'square':
      return tin.sideCm ** 2;
    case 'rectangle':
      return tin.lengthCm * tin.widthCm;
  }
}

/** The round tin diameter that would give this base area. */
export function roundDiameterForArea(areaCm2: number): number {
  return 2 * Math.sqrt(areaCm2 / Math.PI);
}

/** Describes a tin for people, in cm with inches alongside. */
export function describeTin(tin: Tin): string {
  const cmIn = (cm: number) => `${formatCm(cm)}cm (${formatInches(cm / CM_PER_INCH)}in)`;
  switch (tin.shape) {
    case 'round':
      return `${cmIn(tin.diameterCm)} round`;
    case 'square':
      return `${cmIn(tin.sideCm)} square`;
    case 'rectangle':
      return `${formatCm(tin.lengthCm)} × ${formatCm(tin.widthCm)}cm (${formatInches(
        tin.lengthCm / CM_PER_INCH,
      )} × ${formatInches(tin.widthCm / CM_PER_INCH)}in) rectangle`;
  }
}

function formatCm(cm: number): string {
  return String(Math.round(cm * 2) / 2);
}

function formatInches(inches: number): string {
  return String(Math.round(inches * 2) / 2);
}
