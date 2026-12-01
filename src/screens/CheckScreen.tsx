import { useId, useRef, useState, type FormEvent } from 'react';
import { Choice } from '../components/Choice';
import { ScreenHeading } from '../components/ScreenHeading';
import { parseMeasurement } from '../components/units';
import { type OvenSettings } from '../baking/airFryerSettings';
import { type ParsedRecipe } from '../recipe/schema';
import { type Unit } from '../scaling/amounts';
import { type EggSize } from '../scaling/eggs';
import { type Ingredient } from '../scaling/scaleRecipe';
import { DEFAULT_SOURCE_TIN, type Tin } from '../scaling/tins';

/** The recipe after the baker has checked and corrected it. */
export interface CheckedRecipe {
  title: string;
  ingredients: Ingredient[];
  /** Ingredients with no amount ("icing sugar, to dust"), passed through unscaled. */
  unmeasured: string[];
  sourceTin: Tin;
  sourceTinCount: number;
  recipeEggSize: EggSize;
  method: string[];
  /** The recipe's oven settings, confirmed by the baker. */
  oven: OvenSettings;
}

interface Props {
  recipe: ParsedRecipe;
  onBack: () => void;
  onConfirm: (checked: CheckedRecipe) => void;
}

type RowUnit = Unit | 'none';
interface Row {
  key: number;
  name: string;
  quantity: string;
  unit: RowUnit;
}

const UNIT_LABELS: Record<RowUnit, string> = {
  g: 'g',
  ml: 'ml',
  tsp: 'tsp',
  tbsp: 'tbsp',
  egg: 'eggs',
  whole: 'whole',
  kg: 'kg',
  l: 'litres',
  none: 'no amount',
};
const UNIT_OPTIONS: RowUnit[] = ['g', 'ml', 'tsp', 'tbsp', 'egg', 'whole', 'none'];

type ShapeChoice = Tin['shape'] | 'unknown';

let nextKey = 0;

export function CheckScreen({ recipe, onBack, onConfirm }: Props) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [rows, setRows] = useState<Row[]>(() =>
    recipe.ingredients.map((i) => ({
      key: nextKey++,
      name: i.name,
      quantity: i.quantity === null ? '' : String(i.quantity),
      unit: i.quantity === null || i.unit === null ? 'none' : i.unit,
    })),
  );
  const tin = recipe.sourceTin;
  const [shape, setShape] = useState<ShapeChoice>(tin.shape);
  const [size, setSize] = useState({
    diameter: tin.diameterCm?.toString() ?? '',
    side: tin.sideCm?.toString() ?? '',
    length: tin.lengthCm?.toString() ?? '',
    width: tin.widthCm?.toString() ?? '',
  });
  const [count, setCount] = useState(String(tin.count || 1));
  const [eggSize, setEggSize] = useState<EggSize | 'unknown'>(recipe.eggSize);
  const [ovenTemp, setOvenTemp] = useState(recipe.ovenTemperatureC?.toString() ?? '');
  const [ovenType, setOvenType] = useState<'conventional' | 'fan'>(recipe.fanOven ? 'fan' : 'conventional');
  const [bakeTime, setBakeTime] = useState(recipe.bakeMinutes?.toString() ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    for (const row of rows) {
      if (!row.name.trim()) next[`name-${row.key}`] = 'Enter the ingredient, or remove this row.';
      if (row.unit !== 'none') {
        const q = parseMeasurement(row.quantity);
        if (q === null || q <= 0) next[`qty-${row.key}`] = 'Enter an amount, or choose “no amount”.';
        else if (row.unit === 'egg' && !Number.isInteger(q)) next[`qty-${row.key}`] = 'Enter a whole number of eggs.';
      }
    }
    if (rows.filter((r) => r.unit !== 'none').length === 0) next.rows = 'Add at least one ingredient with an amount.';
    const dims = shape === 'round' ? ['diameter'] : shape === 'square' ? ['side'] : shape === 'rectangle' ? ['length', 'width'] : [];
    for (const d of dims) {
      const v = parseMeasurement(size[d as keyof typeof size]);
      if (v === null || v < 5 || v > 40) next[`tin-${d}`] = 'Enter the tin size in cm, between 5 and 40.';
    }
    const tinCount = parseMeasurement(count);
    if (tinCount === null || tinCount < 1 || tinCount > 4 || !Number.isInteger(tinCount)) {
      next.count = 'Enter how many tins, from 1 to 4.';
    }
    const temp = parseMeasurement(ovenTemp);
    if (temp === null || temp < 100 || temp > 250) next.ovenTemp = 'Enter the oven temperature from the recipe in °C, like 180.';
    const minutes = parseMeasurement(bakeTime);
    if (minutes === null || minutes < 5 || minutes > 180) next.bakeTime = 'Enter the baking time from the recipe in minutes, like 25.';
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .field--error input')?.focus(),
      );
      return;
    }

    const cm = (d: keyof typeof size) => parseMeasurement(size[d])!;
    const sourceTin: Tin =
      shape === 'round'
        ? { shape: 'round', diameterCm: cm('diameter') }
        : shape === 'square'
          ? { shape: 'square', sideCm: cm('side') }
          : shape === 'rectangle'
            ? { shape: 'rectangle', lengthCm: cm('length'), widthCm: cm('width') }
            : DEFAULT_SOURCE_TIN;

    onConfirm({
      title: recipe.title,
      ingredients: rows
        .filter((r) => r.unit !== 'none')
        .map((r) => ({ name: r.name.trim(), quantity: parseMeasurement(r.quantity)!, unit: r.unit as Unit })),
      unmeasured: rows.filter((r) => r.unit === 'none').map((r) => r.name.trim()),
      sourceTin,
      sourceTinCount: shape === 'unknown' ? 1 : tinCount!,
      recipeEggSize: eggSize === 'unknown' ? 'medium' : eggSize,
      method: recipe.method,
      oven: { temperatureC: temp!, fan: ovenType === 'fan', minutes: minutes! },
    });
  }

  return (
    <>
      <ScreenHeading step="Step 3 of 4">Check the ingredients we found</ScreenHeading>
      <p className="lede">
        {recipe.title ? <strong>{recipe.title}. </strong> : null}
        We can misread things, so check each amount against your recipe and fix anything that’s wrong.
      </p>

      {recipe.conversions.length > 0 && (
        <div className="notice">
          <p className="notice-title">What we changed</p>
          <ul>
            {recipe.conversions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <form ref={formRef} onSubmit={submit} noValidate>
        <section aria-labelledby={`${id}-ingredients`}>
          <h2 id={`${id}-ingredients`}>Ingredients</h2>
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
              return (
                <li key={row.key} className={`ingredient-row${nameError || qtyError ? ' field--error' : ''}`}>
                  <label htmlFor={`${id}-name-${row.key}`} className="visually-hidden">
                    Ingredient {index + 1}
                  </label>
                  {nameError && <RowError id={`${id}-name-${row.key}-error`} message={nameError} />}
                  <input
                    id={`${id}-name-${row.key}`}
                    type="text"
                    className="wide"
                    value={row.name}
                    onChange={(e) => update(row.key, { name: e.target.value })}
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? `${id}-name-${row.key}-error` : undefined}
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
                      onChange={(e) => update(row.key, { quantity: e.target.value })}
                      aria-invalid={qtyError ? true : undefined}
                      aria-describedby={qtyError ? `${id}-qty-${row.key}-error` : undefined}
                    />
                    <label htmlFor={`${id}-unit-${row.key}`} className="visually-hidden">
                      Unit for {label}
                    </label>
                    <select
                      id={`${id}-unit-${row.key}`}
                      value={row.unit}
                      onChange={(e) => update(row.key, { unit: e.target.value as RowUnit })}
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
                      onClick={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
                    >
                      Remove<span className="visually-hidden"> {label}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setRows((prev) => [...prev, { key: nextKey++, name: '', quantity: '', unit: 'g' }])}
          >
            Add an ingredient
          </button>
        </section>

        <section aria-labelledby={`${id}-tin`}>
          <h2 id={`${id}-tin`}>The recipe’s tin</h2>
          <p className="hint">The tin the original recipe is written for, so we can scale it to yours.</p>
          <Choice<ShapeChoice>
            legend="Shape"
            name="source-shape"
            inline
            value={shape}
            onChange={setShape}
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
          {shape === 'round' && (
            <SizeField id={`${id}-d`} label="Diameter" value={size.diameter} error={errors['tin-diameter']} onChange={(v) => setSize({ ...size, diameter: v })} />
          )}
          {shape === 'square' && (
            <SizeField id={`${id}-s`} label="Side" value={size.side} error={errors['tin-side']} onChange={(v) => setSize({ ...size, side: v })} />
          )}
          {shape === 'rectangle' && (
            <>
              <SizeField id={`${id}-l`} label="Length" value={size.length} error={errors['tin-length']} onChange={(v) => setSize({ ...size, length: v })} />
              <SizeField id={`${id}-w`} label="Width" value={size.width} error={errors['tin-width']} onChange={(v) => setSize({ ...size, width: v })} />
            </>
          )}
          {shape !== 'unknown' && (
            <SizeField
              id={`${id}-count`}
              label="Number of tins"
              hint="2 for a sandwich cake baked in two tins."
              unit=""
              value={count}
              error={errors.count}
              onChange={setCount}
            />
          )}
        </section>

        <Choice<EggSize | 'unknown'>
          legend="Egg size in the recipe"
          name="recipe-eggs"
          inline
          value={eggSize}
          onChange={setEggSize}
          options={[
            { value: 'medium', label: 'Medium' },
            { value: 'large', label: 'Large' },
            { value: 'very large', label: 'Very large' },
            { value: 'unknown', label: 'Not stated' },
          ]}
        />

        <section aria-labelledby={`${id}-oven`}>
          <h2 id={`${id}-oven`}>The recipe’s oven settings</h2>
          <p className="hint">We use these to work out your air fryer temperature and time.</p>
          <SizeField
            id={`${id}-temp`}
            label="Oven temperature"
            hint={recipe.ovenTemperatureC === null ? 'The recipe didn’t say. Use the temperature you’d normally bake it at.' : undefined}
            unit="°C"
            value={ovenTemp}
            error={errors.ovenTemp}
            onChange={setOvenTemp}
          />
          <Choice<'conventional' | 'fan'>
            legend="Is that for a fan oven?"
            name="oven-type"
            inline
            value={ovenType}
            onChange={setOvenType}
            options={[
              { value: 'conventional', label: 'No, conventional' },
              { value: 'fan', label: 'Yes, fan' },
            ]}
          />
          <SizeField
            id={`${id}-time`}
            label="Baking time"
            hint={
              recipe.bakeMinutes === null
                ? 'The recipe didn’t say. Use the longest time you’d normally bake it for.'
                : 'If the recipe gives a range, use the longest time.'
            }
            unit="minutes"
            value={bakeTime}
            error={errors.bakeTime}
            onChange={setBakeTime}
          />
        </section>

        <div className="actions">
          <button type="submit" className="button">
            Scale my recipe
          </button>
          <button type="button" className="button button--secondary" onClick={onBack}>
            Back
          </button>
        </div>
      </form>
    </>
  );
}

function RowError({ id, message }: { id: string; message: string }) {
  return (
    <p className="error" id={id}>
      <span className="visually-hidden">Error: </span>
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
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
