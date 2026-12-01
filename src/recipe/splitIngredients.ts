import { type EggSize } from '../scaling/eggs';
import { type EntryUnit } from './conversions';

/**
 * Splits a pasted ingredient list into rows, using simple fixed rules so it
 * works in the browser with no AI. Anything it can't read is kept and marked,
 * never dropped, so the baker can fix it on the check screen.
 */

export interface SplitRow {
  name: string;
  /** The amount as text, ready for the amount box ("225", "1.5"). Empty when there's no amount. */
  quantity: string;
  /** 'none' for an ingredient with no amount, like "a pinch of salt". */
  unit: EntryUnit | 'none';
  /** Why the row needs checking, when the rules couldn't read it. */
  problem?: string;
}

export interface SplitResult {
  rows: SplitRow[];
  /** The egg size, when the list names one ("3 large eggs"). */
  eggSize?: EggSize;
}

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const FRACTION_CHARS = Object.keys(FRACTIONS).join('');

// One amount: "1 1/2", "1½", "½", "1/2", "1.5" or "225".
const NUMBER = `(?:\\d+(?:\\.\\d+)?\\s*[${FRACTION_CHARS}]|\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[${FRACTION_CHARS}])`;
// A range: "2-3", "2–3", "2 to 3". The first number is used.
const AMOUNT = `(${NUMBER})(?:\\s*(?:-|–|—|to)\\s*${NUMBER})?`;

/** Unit words, longest first so "fl oz" wins over "oz" and "tbsp" over "t". */
const UNIT_WORDS: [RegExp, EntryUnit][] = [
  [/^(?:fl\.?\s*oz|fluid\s+ounces?)\b/i, 'floz'],
  [/^(?:kg|kgs|kilos?|kilograms?)\b/i, 'kg'],
  [/^(?:g|gr|grams?|grammes?)\b/i, 'g'],
  [/^(?:oz|ounces?)\b/i, 'oz'],
  [/^(?:lbs?|pounds?)\b/i, 'lb'],
  [/^(?:ml|millilitres?|milliliters?)\b/i, 'ml'],
  [/^(?:l|litres?|liters?)\b/i, 'l'],
  [/^(?:tbsps?|tbs|tbls?|tablespoons?|T)\b/, 'tbsp'],
  [/^(?:tablespoons?)\b/i, 'tbsp'],
  [/^(?:tsps?|teaspoons?|t)\b/, 'tsp'],
  [/^(?:teaspoons?)\b/i, 'tsp'],
];

const SPOON_WORDS = /^(?:level|heaped|rounded|scant|generous)\s+/i;
const CUPS = /^cups?\b/i;
const EGG = /\beggs?\b/i;
const NOT_WHOLE_EGG = /\b(?:yolks?|whites?)\b/i;

export function splitIngredients(text: string): SplitResult {
  const rows: SplitRow[] = [];
  let eggSize: EggSize | undefined;

  for (const raw of text.split(/\r?\n/)) {
    const line = cleanLine(raw);
    if (!line || isHeading(line)) continue;
    const row = splitLine(line);
    if (row.unit === 'egg' && !eggSize) eggSize = findEggSize(line);
    rows.push(row);
  }
  return { rows, eggSize };
}

/** Removes bullets, numbering, checkboxes and extra spaces. */
function cleanLine(raw: string): string {
  return raw
    .replace(/ /g, ' ')
    .replace(/^\s*(?:[•●◦▪▢☐☑✓✔*·–—-]+\s*)+/, '')
    .replace(/^\s*\d+[.)]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isHeading(line: string): boolean {
  if (/:$/.test(line)) return true;
  if (/^ingredients$/i.test(line)) return true;
  // "For the icing" with no amount in it.
  return /^for the\b/i.test(line) && !/\d/.test(line);
}

function splitLine(line: string): SplitRow {
  // Amount at the start: "225g butter", "3 large eggs", "½ tsp salt".
  const lead = new RegExp(`^${AMOUNT}\\s*`).exec(line);
  if (lead) {
    const quantity = toNumber(lead[1]);
    return fromAmount(quantity, line.slice(lead[0].length), line);
  }

  // Amount at the end: "Butter, 225g" or "Caster sugar 225g".
  const trail = new RegExp(`^(.*?)[,:\\s]+${AMOUNT}\\s*([a-zA-Z. ]+)?$`).exec(line);
  if (trail && trail[3]) {
    const unit = matchUnit(trail[3].trim());
    if (unit && unit.rest === '') {
      return { name: tidyName(trail[1]), quantity: formatNumber(toNumber(trail[2])), unit: unit.unit };
    }
  }

  // No amount: "a pinch of salt", "zest of 1 lemon", "icing sugar, to dust".
  return { name: line, quantity: '', unit: 'none' };
}

function fromAmount(quantity: number, rest: string, line: string): SplitRow {
  rest = rest.replace(SPOON_WORDS, '');
  if (CUPS.test(rest)) {
    return {
      name: line,
      quantity: '',
      unit: 'g',
      problem: 'Cups aren’t used here. Weigh it, or check the packet for grams.',
    };
  }

  let unit: EntryUnit | undefined;
  const matched = matchUnit(rest);
  if (matched) {
    unit = matched.unit;
    rest = matched.rest;
  }
  // A second amount for the same thing: "225g (8oz) butter" or "225g/8oz butter".
  rest = rest.replace(new RegExp(`^(?:\\(\\s*${AMOUNT}\\s*[a-zA-Z. ]*\\)|\\/\\s*${AMOUNT}\\s*[a-zA-Z.]*)\\s*`), '');
  rest = rest.replace(/^of\s+/i, '');
  const name = tidyName(rest);

  if (!unit) {
    if (EGG.test(name) && !NOT_WHOLE_EGG.test(name)) unit = 'egg';
    else unit = 'whole';
  }
  if (!name) {
    return { name: line, quantity: formatNumber(quantity), unit, problem: 'We found an amount but no ingredient. Check this row.' };
  }
  return { name: unit === 'egg' ? eggName(name) : name, quantity: formatNumber(quantity), unit };
}

function matchUnit(text: string): { unit: EntryUnit; rest: string } | undefined {
  for (const [pattern, unit] of UNIT_WORDS) {
    const m = pattern.exec(text);
    if (m) return { unit, rest: text.slice(m[0].length).replace(/^\.\s*/, '').trim() };
  }
  return undefined;
}

function tidyName(name: string): string {
  return name.replace(/^[,\s]+|[,\s]+$/g, '');
}

/** "large free-range eggs, beaten" → "free-range eggs, beaten": the size moves to the egg size question. */
function eggName(name: string): string {
  return tidyName(name.replace(/\b(?:very large|extra large|extra-large|large|medium|small)\s+/i, '')) || 'eggs';
}

function findEggSize(line: string): EggSize | undefined {
  if (/\b(?:very|extra)[\s-]large\b/i.test(line)) return 'very large';
  if (/\blarge\b/i.test(line)) return 'large';
  if (/\bmedium\b/i.test(line)) return 'medium';
  return undefined;
}

function toNumber(text: string): number {
  const t = text.trim();
  const fraction = new RegExp(`^(\\d+(?:\\.\\d+)?)?\\s*([${FRACTION_CHARS}])$`).exec(t);
  if (fraction) return Number(fraction[1] ?? 0) + FRACTIONS[fraction[2]];
  const mixed = /^(\d+)\s+(\d+)\/(\d+)$/.exec(t);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const simple = /^(\d+)\/(\d+)$/.exec(t);
  if (simple) return Number(simple[1]) / Number(simple[2]);
  return Number(t);
}

/** 0.5 → "0.5", 0.3333 → "0.33", 225 → "225". */
function formatNumber(n: number): string {
  return String(Math.round(n * 100) / 100);
}
