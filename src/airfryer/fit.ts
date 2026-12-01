import { type Tin } from '../scaling/tins';
import { type Drawer } from './models';

/** Space to leave around a tin so air can move and you can lift it out (PRD: about 1cm). */
export const SIDE_CLEARANCE_CM = 1;

/**
 * Space to leave between the top of the tin and the element.
 * Assumption: 2cm worked for the owner's 10cm-deep loaf tin in a 12.5cm drawer.
 */
export const DEFAULT_HEADROOM_CM = 2;

export type FitProblem = 'too-wide' | 'too-tall';

export interface FitResult {
  fits: boolean;
  problems: FitProblem[];
  /** Tallest tin that leaves enough headroom. */
  maxTinDepthCm: number;
}

/** The tin's footprint, as [shorter side, longer side]. */
function footprint(tin: Tin): [number, number] {
  switch (tin.shape) {
    case 'round':
      return [tin.diameterCm, tin.diameterCm];
    case 'square':
      return [tin.sideCm, tin.sideCm];
    case 'rectangle':
      return [Math.min(tin.lengthCm, tin.widthCm), Math.max(tin.lengthCm, tin.widthCm)];
  }
}

export function checkFit(tin: Tin, drawer: Drawer, headroomCm = DEFAULT_HEADROOM_CM): FitResult {
  const [tinShort, tinLong] = footprint(tin);
  const drawerShort = Math.min(drawer.widthCm, drawer.lengthCm) - 2 * SIDE_CLEARANCE_CM;
  const drawerLong = Math.max(drawer.widthCm, drawer.lengthCm) - 2 * SIDE_CLEARANCE_CM;
  const maxTinDepthCm = drawer.heightCm - headroomCm;

  const problems: FitProblem[] = [];
  if (tinShort > drawerShort || tinLong > drawerLong) problems.push('too-wide');
  if (tin.depthCm !== undefined && tin.depthCm > maxTinDepthCm) problems.push('too-tall');
  return { fits: problems.length === 0, problems, maxTinDepthCm };
}
