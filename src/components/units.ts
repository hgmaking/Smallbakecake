import { CM_PER_INCH } from '../scaling/tins';

export type LengthUnit = 'cm' | 'in';

/** Reads a typed measurement, accepting "15", "15.5" or "15,5". */
export function parseMeasurement(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) ? n : null;
}

export function toCm(value: number, unit: LengthUnit): number {
  return unit === 'in' ? value * CM_PER_INCH : value;
}

/** 15 → "15", 21.5 → "21.5", 15.24 → "15.2". */
export function formatCm(cm: number): string {
  return String(Math.round(cm * 10) / 10);
}

/**
 * Checks a measurement and returns an error message, or null if it's fine.
 * Limits are generous: tins and drawers are between 1cm and 60cm.
 */
export function validateLength(text: string, unit: LengthUnit, label: string): string | null {
  const value = parseMeasurement(text);
  if (value === null) return `Enter the ${label.toLowerCase()} as a number, like ${unit === 'cm' ? '15' : '6'}.`;
  const cm = toCm(value, unit);
  if (cm < 1 || cm > 60) return `The ${label.toLowerCase()} should be between ${unit === 'cm' ? '1 and 60cm' : '½ and 24in'}.`;
  return null;
}
