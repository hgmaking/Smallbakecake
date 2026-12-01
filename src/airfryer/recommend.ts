import { baseAreaCm2, type Tin } from '../scaling/tins';
import { checkFit, DEFAULT_HEADROOM_CM } from './fit';
import { type Drawer } from './models';
import { RETAILERS } from './retailers';

export interface StandardTin {
  label: string;
  /** What to type into a shop's search box. */
  searchTerm: string;
  tin: Tin;
}

/**
 * Common UK tin sizes, sold in cm and inches. Depths are typical for
 * deep cake tins; loaf tin sizes vary between brands.
 */
export const STANDARD_TINS: readonly StandardTin[] = [
  ...[10, 12, 15, 18, 20].map((d) => ({
    label: `${d}cm (${Math.round(d / 2.5)}in) round`,
    searchTerm: `${d}cm round deep cake tin`,
    tin: { shape: 'round', diameterCm: d, depthCm: 7 } as Tin,
  })),
  ...[15, 18, 20].map((s) => ({
    label: `${s}cm (${Math.round(s / 2.5)}in) square`,
    searchTerm: `${s}cm square cake tin`,
    tin: { shape: 'square', sideCm: s, depthCm: 5 } as Tin,
  })),
  {
    label: '1lb loaf tin (about 17 × 10.5cm)',
    searchTerm: '1lb loaf tin',
    tin: { shape: 'rectangle', lengthCm: 17, widthCm: 10.5, depthCm: 7 },
  },
];

export interface TinRecommendation {
  standard: StandardTin;
  /** Tallest tin that fits under the element. */
  maxDepthCm: number;
  shopLinks: { retailer: string; url: string }[];
}

/** The largest standard tin of each shape that fits the drawer. */
export function recommendTins(drawer: Drawer, headroomCm = DEFAULT_HEADROOM_CM): TinRecommendation[] {
  const best = new Map<Tin['shape'], StandardTin>();
  for (const standard of STANDARD_TINS) {
    if (!checkFit(standard.tin, drawer, headroomCm).fits) continue;
    const current = best.get(standard.tin.shape);
    if (!current || baseAreaCm2(standard.tin) > baseAreaCm2(current.tin)) {
      best.set(standard.tin.shape, standard);
    }
  }
  return [...best.values()].map((standard) => ({
    standard,
    maxDepthCm: drawer.heightCm - headroomCm,
    shopLinks: RETAILERS.map((r) => ({ retailer: r.name, url: r.searchUrl(standard.searchTerm) })),
  }));
}
