import { useId, useRef, useState, type FormEvent } from 'react';
import { Choice } from '../components/Choice';
import { ScreenHeading } from '../components/ScreenHeading';
import { parseMeasurement, toCm, type LengthUnit } from '../components/units';
import { suggestMinutes, suggestTemperatureC, type AirFryerSettings } from '../baking/airFryerSettings';
import { toFanC, toMetric, type EntryUnit, type OvenScale } from '../recipe/conversions';
import { splitIngredients } from '../recipe/splitIngredients';
import { type EggSize } from '../scaling/eggs';
import { type Ingredient } from '../scaling/scaleRecipe';
import { DEFAULT_SOURCE_TIN, describeTin, type Tin } from '../scaling/tins';
import { type ChosenTin } from './TinScreen';

/** The recipe as the baker typed it in, ready to scale. */
export interface CheckedRecipe {
  title: string;
  ingredients: Ingredient[];
  /** Ingredients with no amount ("icing sugar, to dust"), passed through unscaled. */
  unmeasured: string[];
  sourceTin: Tin;
  sourceTinCount: number;
  recipeEggSize: EggSize;
  method: string[];
  /** The air fryer settings, confirmed by the baker. */
  airFryer: AirFryerSettings;
  /** The recipe's own settings, shown on the card for reference. */
  recipeOven: { fanTemperatureC: number | null; minutes: number | null };
}

type RowUnit = EntryUnit | 'none';
interface Row {
  key: number;
  name: string;
  quantity: string;
  unit: RowUnit;
  /** Why a pasted line needs checking. Cleared once the baker edits the row. */
  problem?: string;
}

type ShapeChoice = Tin['shape'] | 'unknown';

/** Everything typed into the form, kept so going back doesn't lose it. */
export interface RecipeDraft {
  title: string;
  /** The ingredient list as pasted. */
  pasted: string;
  rows: Row[];
  shape: ShapeChoice | null;
  tinUnit: LengthUnit;
  size: { diameter: string; side: string; length: string; width: string };
  count: string;
  eggSize: EggSize | 'unknown';
  ovenTemp: string;
  ovenScale: OvenScale;
  ovenMinutes: string;
  /** null until the baker changes the suggested setting. */
  fryerTemp: string | null;
  fryerTime: string | null;
  method: string;
}

interface Props {
  /** The baker's tin from step 2. */
  tin: ChosenTin;
  initial: RecipeDraft | null;
  onBack: (draft: RecipeDraft) => void;
  onConfirm: (recipe: CheckedRecipe, draft: RecipeDraft) => void;
}

const UNIT_LABELS: Record<RowUnit, string> = {
  g: 'g',
  kg: 'kg',
  oz: 'oz',
  lb: 'lb',
  ml: 'ml',
  l: 'litres',
  floz: 'fl oz',
  tsp: 'tsp',
  tbsp: 'tbsp',
  egg: 'eggs',
  whole: 'whole',
  none: 'no amount',
};
const UNIT_OPTIONS: RowUnit[] = ['g', 'oz', 'lb', 'kg', 'ml', 'floz', 'l', 'tsp', 'tbsp', 'egg', 'whole', 'none'];

const OVEN_LABELS: Record<OvenScale, string> = {
  fan: '°C fan',
  conventional: '°C (not fan)',
  fahrenheit: '°F',
  gas: 'Gas mark',
};

let nextKey = 0;
const blankRow = (unit: RowUnit = 'g'): Row => ({ key: nextKey++, name: '', quantity: '', unit });

function emptyDraft(): RecipeDraft {
  return {
    title: '',
    pasted: '',
    rows: [blankRow(), blankRow(), blankRow('egg'), blankRow()],
    shape: null,
    tinUnit: 'cm',
    size: { diameter: '', side: '', length: '', width: '' },
    count: '1',
    eggSize: 'unknown',
    ovenTemp: '',
    ovenScale: 'fan',
    ovenMinutes: '',
    fryerTemp: null,
    fryerTime: null,
    method: '',
  };
}

export function RecipeScreen({ tin: bakerTin, initial, onBack, onConfirm }: Props) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<RecipeDraft>(() => initial ?? emptyDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<RecipeDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const updateRow = (key: number, patch: Partial<Row>) =>
    setDraft((d) => ({ ...d, rows: d.rows.map((r) => (r.key === key ? { ...r, ...patch, problem: undefined } : r)) }));
  const [splitMessage, setSplitMessage] = useState('');
  const canReadClipboard = typeof navigator !== 'undefined' && typeof navigator.clipboard?.readText === 'function';

  /** Splits the pasted list into rows, replacing the rows below. */
  function fillFromText(text: string) {
    const { rows: split, eggSize } = splitIngredients(text);
    if (split.length === 0) {
      setSplitMessage('We couldn’t find any ingredients. Paste the list with one ingredient per line.');
      return;
    }
    setDraft((d) => ({
      ...d,
      pasted: text,
      rows: split.map((r) => ({ key: nextKey++, ...r })),
      eggSize: d.eggSize === 'unknown' && eggSize ? eggSize : d.eggSize,
    }));
    setErrors({});
    const toCheck = split.filter((r) => r.problem).length;
    const found = split.length === 1 ? 'We found 1 ingredient.' : `We found ${split.length} ingredients.`;
    setSplitMessage(
      toCheck === 0
        ? `${found} Check them below.`
        : `${found} ${toCheck === 1 ? '1 needs' : `${toCheck} need`} checking, marked below.`,
    );
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      set({ pasted: text });
      fillFromText(text);
    } catch {
      setSplitMessage('Your browser didn’t let us paste. Paste into the box instead, then choose “Fill in the ingredients”.');
    }
  }

  const { rows, shape, size, tinUnit } = draft;

  // The recipe's oven settings, and the air fryer settings suggested from them.
  const ovenValue = parseMeasurement(draft.ovenTemp);
  const fanC = ovenValue === null ? null : toFanC(ovenValue, draft.ovenScale);
  const ovenMinutesValue = parseMeasurement(draft.ovenMinutes);
  const recipeMinutes = ovenMinutesValue !== null && ovenMinutesValue > 0 ? ovenMinutesValue : null;
  const ovenLooksWrong = fanC === null ? ovenValue !== null : fanC < 100 || fanC > 250;
  const suggestedTemp = fanC !== null && !ovenLooksWrong ? String(suggestTemperatureC(fanC)) : '';
  const suggestedTime = recipeMinutes !== null && suggestMinutes(recipeMinutes) >= 5 ? String(suggestMinutes(recipeMinutes)) : '';
  const fryerTemp = draft.fryerTemp ?? suggestedTemp;
  const fryerTime = draft.fryerTime ?? suggestedTime;

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    // Rows left completely blank are ignored.
    const filled = rows.filter((r) => r.name.trim() || r.quantity.trim());
    for (const row of filled) {
      if (!row.name.trim()) next[`name-${row.key}`] = 'Enter the ingredient, or remove this row.';
      if (row.unit !== 'none') {
        const q = parseMeasurement(row.quantity);
        if (q === null || q <= 0) next[`qty-${row.key}`] = 'Enter an amount, or choose “no amount”.';
        else if (row.unit === 'egg' && !Number.isInteger(q)) next[`qty-${row.key}`] = 'Enter a whole number of eggs.';
      }
    }
    if (filled.filter((r) => r.unit !== 'none').length === 0) next.rows = 'Add at least one ingredient with an amount.';

    if (!shape) next.shape = 'Choose the shape of the recipe’s tin, or “Not stated”.';
    const dims = shape === 'round' ? ['diameter'] : shape === 'square' ? ['side'] : shape === 'rectangle' ? ['length', 'width'] : [];
    for (const d of dims) {
      const v = parseMeasurement(size[d as keyof typeof size]);
      const cm = v === null ? null : toCm(v, tinUnit);
      if (cm === null || cm < 5 || cm > 40) {
        next[`tin-${d}`] = tinUnit === 'cm' ? 'Enter the tin size in cm, between 5 and 40.' : 'Enter the tin size in inches, between 2 and 16.';
      }
    }
    const tinCount = parseMeasurement(draft.count);
    if (shape !== 'unknown' && (tinCount === null || tinCount < 1 || tinCount > 4 || !Number.isInteger(tinCount))) {
      next.count = 'Enter how many tins, from 1 to 4.';
    }
    if (draft.ovenTemp.trim() && ovenLooksWrong) {
      next.ovenTemp = draft.ovenScale === 'gas' ? 'Enter a gas mark from 1 to 9.' : 'Check the oven temperature, or leave it blank.';
    }
    if (draft.ovenMinutes.trim() && recipeMinutes === null) next.ovenMinutes = 'Enter the baking time in minutes, or leave it blank.';
    const temp = parseMeasurement(fryerTemp);
    if (temp === null || temp < 80 || temp > 230) next.fryerTemp = 'Enter the air fryer temperature in °C, like 140.';
    const minutes = parseMeasurement(fryerTime);
    if (minutes === null || minutes < 5 || minutes > 180) next.fryerTime = 'Enter the air fryer time in minutes, like 15.';
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"], .field--error input, .field--error select')
          ?.focus(),
      );
      return;
    }

    const cm = (d: keyof typeof size) => toCm(parseMeasurement(size[d])!, tinUnit);
    const sourceTin: Tin =
      shape === 'round'
        ? { shape: 'round', diameterCm: cm('diameter') }
        : shape === 'square'
          ? { shape: 'square', sideCm: cm('side') }
          : shape === 'rectangle'
            ? { shape: 'rectangle', lengthCm: cm('length'), widthCm: cm('width') }
            : DEFAULT_SOURCE_TIN;

    onConfirm(
      {
        title: draft.title.trim(),
        ingredients: filled
          .filter((r) => r.unit !== 'none')
          .map((r) => ({ name: r.name.trim(), ...toMetric(parseMeasurement(r.quantity)!, r.unit as EntryUnit) })),
        unmeasured: filled.filter((r) => r.unit === 'none').map((r) => r.name.trim()),
        sourceTin,
        sourceTinCount: shape === 'unknown' ? 1 : tinCount!,
        recipeEggSize: draft.eggSize === 'unknown' ? 'medium' : draft.eggSize,
        method: draft.method
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        airFryer: { temperatureC: temp!, minutes: minutes! },
        recipeOven: { fanTemperatureC: fanC, minutes: recipeMinutes },
      },
      draft,
    );
  }

  return (
    <>
      <ScreenHeading step="Step 3 of 4">Your recipe</ScreenHeading>
      <p className="lede">
        Copy the ingredient list from the recipe you’d like to bake and paste it in. We’ll split it up, scale it to
        your tin and work out the air fryer settings.
      </p>

      <form ref={formRef} onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={`${id}-title`}>Recipe name (optional)</label>
          <input
            id={`${id}-title`}
            type="text"
            className="wide"
            value={draft.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </div>

        <section aria-labelledby={`${id}-ingredients`}>
          <h2 id={`${id}-ingredients`}>Ingredients</h2>
          <div className="field">
            <label htmlFor={`${id}-pasted`}>Paste the ingredient list</label>
            <p className="hint" id={`${id}-pasted-hint`}>
              Copy the whole list from the recipe, one ingredient per line.
            </p>
            <textarea
              id={`${id}-pasted`}
              rows={6}
              value={draft.pasted}
              onChange={(e) => set({ pasted: e.target.value })}
              onPaste={(e) => {
                // Pasting into an empty box fills in the ingredients straight away.
                const box = e.currentTarget;
                const replacesAll = box.value === '' || (box.selectionStart === 0 && box.selectionEnd === box.value.length);
                const text = e.clipboardData.getData('text');
                if (replacesAll && text.trim()) {
                  e.preventDefault();
                  set({ pasted: text });
                  fillFromText(text);
                }
              }}
              aria-describedby={`${id}-pasted-hint`}
            />
            <div className="actions actions--inline">
              {canReadClipboard && (
                <button type="button" className="button" onClick={pasteFromClipboard}>
                  Paste
                </button>
              )}
              <button
                type="button"
                className="button button--secondary"
                onClick={() => fillFromText(draft.pasted)}
              >
                Fill in the ingredients
              </button>
            </div>
            <p className="hint split-message" role="status">
              {splitMessage}
            </p>
          </div>
          <p className="hint">
            Check each row, or type ingredients in by hand. If the recipe uses cups, check the packet or weigh it in
            grams.
          </p>
          {errors.rows && (
            <p className="error">
              <span className="visually-hidden">Error: </span>
              {errors.rows}
            </p>
          )}
          <ul className="ingredient-rows">
            {rows.map((row, index) => {
              const label = row.name.trim() || `ingredient ${index + 1}`;
              const nameError = errors[`name-${row.key}`];
              const qtyError = errors[`qty-${row.key}`];
              const check = !nameError && !qtyError ? row.problem : undefined;
              return (
                <li key={row.key} className={`ingredient-row${nameError || qtyError || check ? ' field--error' : ''}`}>
                  <label htmlFor={`${id}-name-${row.key}`} className="visually-hidden">
                    Ingredient {index + 1}
                  </label>
                  {nameError && <RowError id={`${id}-name-${row.key}-error`} message={nameError} />}
                  {check && <RowError id={`${id}-name-${row.key}-check`} message={check} prefix="Check: " />}
                  <input
                    id={`${id}-name-${row.key}`}
                    type="text"
                    className="wide"
                    placeholder={index === 0 ? 'e.g. self-raising flour' : undefined}
                    value={row.name}
                    onChange={(e) => updateRow(row.key, { name: e.target.value })}
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={
                      nameError ? `${id}-name-${row.key}-error` : check ? `${id}-name-${row.key}-check` : undefined
                    }
                  />
                  {qtyError && <RowError id={`${id}-qty-${row.key}-error`} message={qtyError} />}
                  <div className="ingredient-amount">
                    <label htmlFor={`${id}-qty-${row.key}`} className="visually-hidden">
                      Amount of {label}
                    </label>
                    <input
                      id={`${id}-qty-${row.key}`}
                      type="text"
                      inputMode="decimal"
                      value={row.unit === 'none' ? '' : row.quantity}
                      disabled={row.unit === 'none'}
                      onChange={(e) => updateRow(row.key, { quantity: e.target.value })}
                      aria-invalid={qtyError ? true : undefined}
                      aria-describedby={qtyError ? `${id}-qty-${row.key}-error` : undefined}
                    />
                    <label htmlFor={`${id}-unit-${row.key}`} className="visually-hidden">
                      Unit for {label}
                    </label>
                    <select
                      id={`${id}-unit-${row.key}`}
                      value={row.unit}
                      onChange={(e) => updateRow(row.key, { unit: e.target.value as RowUnit })}
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABELS[u]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="link-button remove"
                      onClick={() => set({ rows: rows.filter((r) => r.key !== row.key) })}
                    >
                      Remove<span className="visually-hidden"> {label}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="button" className="button button--secondary" onClick={() => set({ rows: [...rows, blankRow()] })}>
            Add an ingredient
          </button>
        </section>

        <section aria-labelledby={`${id}-tin`}>
          <h2 id={`${id}-tin`}>The recipe’s tin</h2>
          <p className="hint">
            We scale from the recipe’s tin to yours, the {bakerTin.label} tin from step 2.
          </p>
          <Choice<ShapeChoice>
            legend="Shape"
            name="source-shape"
            inline
            value={shape}
            error={errors.shape}
            onChange={(s) => set({ shape: s })}
            options={[
              { value: 'round', label: 'Round' },
              { value: 'square', label: 'Square' },
              { value: 'rectangle', label: 'Loaf or rectangle' },
              { value: 'unknown', label: 'Not stated' },
            ]}
          />
          {shape === 'unknown' && (
            <p className="hint">We’ll assume one 20cm round tin, the most common size for a cake recipe.</p>
          )}
          {shape && shape !== 'unknown' && (
            <>
              <Choice<LengthUnit>
                legend="Measured in"
                name="source-unit"
                inline
                value={tinUnit}
                onChange={(u) => set({ tinUnit: u })}
                options={[
                  { value: 'cm', label: 'cm' },
                  { value: 'in', label: 'Inches' },
                ]}
              />
              {shape === 'round' && (
                <SizeField id={`${id}-d`} label="Diameter" unit={tinUnit} value={size.diameter} error={errors['tin-diameter']} onChange={(v) => set({ size: { ...size, diameter: v } })} />
              )}
              {shape === 'square' && (
                <SizeField id={`${id}-s`} label="Side" unit={tinUnit} value={size.side} error={errors['tin-side']} onChange={(v) => set({ size: { ...size, side: v } })} />
              )}
              {shape === 'rectangle' && (
                <>
                  <SizeField id={`${id}-l`} label="Length" unit={tinUnit} value={size.length} error={errors['tin-length']} onChange={(v) => set({ size: { ...size, length: v } })} />
                  <SizeField id={`${id}-w`} label="Width" unit={tinUnit} value={size.width} error={errors['tin-width']} onChange={(v) => set({ size: { ...size, width: v } })} />
                </>
              )}
              <SizeField
                id={`${id}-count`}
                label="Number of tins"
                hint="2 for a sandwich cake baked in two tins."
                unit=""
                value={draft.count}
                error={errors.count}
                onChange={(v) => set({ count: v })}
              />
              <TinSummary shape={shape} size={size} unit={tinUnit} count={draft.count} />
            </>
          )}
        </section>

        <Choice<EggSize | 'unknown'>
          legend="Egg size in the recipe"
          name="recipe-eggs"
          inline
          value={draft.eggSize}
          onChange={(e) => set({ eggSize: e })}
          options={[
            { value: 'medium', label: 'Medium' },
            { value: 'large', label: 'Large' },
            { value: 'very large', label: 'Very large' },
            { value: 'unknown', label: 'Not stated' },
          ]}
        />

        <section aria-labelledby={`${id}-oven`}>
          <h2 id={`${id}-oven`}>Oven settings in the recipe</h2>
          <div className={`field${errors.ovenTemp ? ' field--error' : ''}`}>
            <label htmlFor={`${id}-oven-temp`}>Oven temperature</label>
            {errors.ovenTemp && <RowError id={`${id}-oven-temp-error`} message={errors.ovenTemp} />}
            <div className="measure">
              <input
                id={`${id}-oven-temp`}
                type="text"
                inputMode="decimal"
                value={draft.ovenTemp}
                onChange={(e) => set({ ovenTemp: e.target.value })}
                aria-invalid={errors.ovenTemp ? true : undefined}
                aria-describedby={errors.ovenTemp ? `${id}-oven-temp-error` : undefined}
              />
              <label htmlFor={`${id}-oven-scale`} className="visually-hidden">
                Temperature scale
              </label>
              <select
                id={`${id}-oven-scale`}
                value={draft.ovenScale}
                onChange={(e) => set({ ovenScale: e.target.value as OvenScale })}
              >
                {(Object.keys(OVEN_LABELS) as OvenScale[]).map((s) => (
                  <option key={s} value={s}>
                    {OVEN_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <SizeField
            id={`${id}-oven-time`}
            label="Baking time"
            hint="If it gives a range, like 20–25 minutes, use the longer time."
            unit="minutes"
            value={draft.ovenMinutes}
            error={errors.ovenMinutes}
            onChange={(v) => set({ ovenMinutes: v })}
          />
        </section>

        <section aria-labelledby={`${id}-fryer`}>
          <h2 id={`${id}-fryer`}>Air fryer settings</h2>
          <p className="hint">We take 20°C off the fan oven temperature and 10 minutes off the baking time.</p>
          <SizeField
            id={`${id}-temp`}
            label="Air fryer temperature"
            hint={
              suggestedTemp
                ? `${draft.ovenScale === 'fan' ? `${fanC}°C fan` : `That’s ${fanC}°C in a fan oven`}, so we suggest ${suggestedTemp}°C.`
                : ovenLooksWrong
                  ? 'That oven temperature doesn’t look right. Check the scale next to it (°C fan, °C, °F or gas mark).'
                  : 'Fill in the oven temperature above and we’ll suggest one, or enter the fan oven temperature minus 20°C.'
            }
            unit="°C"
            value={fryerTemp}
            error={errors.fryerTemp}
            onChange={(v) => set({ fryerTemp: v })}
          />
          <SizeField
            id={`${id}-time`}
            label="Air fryer time"
            hint={
              suggestedTime
                ? `${recipeMinutes} minutes in the oven, so we suggest ${suggestedTime}.`
                : 'Fill in the baking time above and we’ll suggest one, or enter it minus 10 minutes.'
            }
            unit="minutes"
            value={fryerTime}
            error={errors.fryerTime}
            onChange={(v) => set({ fryerTime: v })}
          />
        </section>

        <div className="field">
          <label htmlFor={`${id}-method`}>Method (optional)</label>
          <p className="hint" id={`${id}-method-hint`}>
            One step per line. It goes on your recipe card as written.
          </p>
          <textarea
            id={`${id}-method`}
            rows={6}
            value={draft.method}
            onChange={(e) => set({ method: e.target.value })}
            aria-describedby={`${id}-method-hint`}
          />
        </div>

        <div className="actions">
          <button type="submit" className="button">
            Scale my recipe
          </button>
          <button type="button" className="button button--secondary" onClick={() => onBack(draft)}>
            Back
          </button>
        </div>
      </form>
    </>
  );
}

function TinSummary({
  shape,
  size,
  unit,
  count,
}: {
  shape: Tin['shape'];
  size: RecipeDraft['size'];
  unit: LengthUnit;
  count: string;
}) {
  const n = (v: string) => toCm(parseMeasurement(v) ?? 0, unit);
  const tin: Tin =
    shape === 'round'
      ? { shape, diameterCm: n(size.diameter) }
      : shape === 'square'
        ? { shape, sideCm: n(size.side) }
        : { shape, lengthCm: n(size.length), widthCm: n(size.width) };
  const sizes = shape === 'rectangle' ? [size.length, size.width] : [shape === 'round' ? size.diameter : size.side];
  if (sizes.some((s) => !(parseMeasurement(s) ?? 0))) return null;
  const tins = parseMeasurement(count) ?? 1;
  return (
    <p className="hint" aria-live="polite">
      {tins > 1 ? `${tins} × ${describeTin(tin)} tins` : `One ${describeTin(tin)} tin`}
    </p>
  );
}

function RowError({ id, message, prefix = 'Error: ' }: { id: string; message: string; prefix?: string }) {
  return (
    <p className="error" id={id}>
      <span className="visually-hidden">{prefix}</span>
      {message}
    </p>
  );
}

function SizeField(props: {
  id: string;
  label: string;
  hint?: string;
  unit?: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const { id, label, hint, unit = 'cm', value, error, onChange } = props;
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && <RowError id={`${id}-error`} message={error} />}
      <div className="measure">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {unit && (
          <span className="measure-unit" aria-hidden="true">
            {unit === 'in' ? 'in' : unit}
          </span>
        )}
      </div>
    </div>
  );
}
