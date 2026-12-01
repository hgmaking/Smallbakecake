export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'tsp' | 'tbsp' | 'whole' | 'egg';

const TSP_PER_TBSP = 3;

const FRACTIONS: Record<number, string> = {
  0.125: '⅛',
  0.25: '¼',
  0.5: '½',
  0.75: '¾',
};

/** A scaled amount in a form you can measure in a home kitchen. */
export interface KitchenAmount {
  quantity: number | null;
  unit: Unit | 'pinch';
  text: string;
}

/**
 * Rounds a scaled amount to something you can measure:
 * - weights and volumes to whole grams or millilitres (nearest 5 from 100 up)
 * - spoons to ¼ tsp steps (⅛ tsp for very small amounts, "a pinch" below that),
 *   and to ½ tbsp steps from a tablespoon up
 * - whole items (a lemon, a vanilla pod) to the nearest half
 */
export function toKitchenAmount(quantity: number, unit: Unit): KitchenAmount {
  switch (unit) {
    case 'kg':
      return toKitchenAmount(quantity * 1000, 'g');
    case 'l':
      return toKitchenAmount(quantity * 1000, 'ml');
    case 'g':
    case 'ml': {
      if (quantity < 0.5) return pinch();
      const rounded = quantity >= 100 ? Math.round(quantity / 5) * 5 : Math.round(quantity);
      return { quantity: rounded, unit, text: `${rounded}${unit}` };
    }
    case 'tbsp':
      return spoons(quantity * TSP_PER_TBSP);
    case 'tsp':
      return spoons(quantity);
    case 'whole': {
      const rounded = Math.max(0.5, Math.round(quantity * 2) / 2);
      return { quantity: rounded, unit, text: formatNumber(rounded) };
    }
    case 'egg':
      throw new Error('Eggs are rounded separately, to whole eggs');
  }
}

function pinch(): KitchenAmount {
  return { quantity: null, unit: 'pinch', text: 'A pinch' };
}

function spoons(tsp: number): KitchenAmount {
  if (tsp < 1 / 16) return pinch();
  // A tablespoon or more: the nearest half tablespoon is precise enough.
  if (tsp >= TSP_PER_TBSP - 0.125) {
    const tbsp = Math.round((tsp / TSP_PER_TBSP) * 2) / 2;
    return { quantity: tbsp * TSP_PER_TBSP, unit: 'tsp', text: `${formatNumber(tbsp)} tbsp` };
  }
  const rounded = tsp < 3 / 16 ? 0.125 : Math.round(tsp * 4) / 4;
  return { quantity: rounded, unit: 'tsp', text: `${formatNumber(rounded)} tsp` };
}

/** 1.5 → "1½", 0.25 → "¼", 2 → "2". */
export function formatNumber(n: number): string {
  const whole = Math.floor(n);
  const frac = Math.round((n - whole) * 1000) / 1000;
  const glyph = FRACTIONS[frac];
  if (frac === 0) return String(whole);
  if (glyph) return whole === 0 ? glyph : `${whole}${glyph}`;
  return String(Math.round(n * 100) / 100);
}
