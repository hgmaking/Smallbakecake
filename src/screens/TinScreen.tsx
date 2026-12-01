import { useRef, useState, type FormEvent } from 'react';
import { checkFit, recommendTins, SIDE_CLEARANCE_CM, type FitResult } from '../airfryer';
import { Choice } from '../components/Choice';
import { MeasureInput } from '../components/MeasureInput';
import { ScreenHeading } from '../components/ScreenHeading';
import { formatCm, parseMeasurement, toCm, validateLength, type LengthUnit } from '../components/units';
import { describeTin, type Tin } from '../scaling/tins';
import { type ChosenAirFryer } from './AirFryerScreen';

export interface ChosenTin {
  tin: Tin;
  label: string;
  owned: boolean;
}

interface Props {
  airFryer: ChosenAirFryer;
  /** The baker's earlier answer, so going back doesn't lose it. */
  initial?: ChosenTin | null;
  onBack: () => void;
  onContinue: (tin: ChosenTin) => void;
}

type Situation = 'have' | 'need';
type Shape = Tin['shape'];
type Field = 'diameter' | 'side' | 'length' | 'width' | 'depth';

const FIELDS: Record<Shape, { key: Field; label: string; hint?: string }[]> = {
  round: [{ key: 'diameter', label: 'Diameter', hint: 'Across the inside of the tin.' }],
  square: [{ key: 'side', label: 'Side', hint: 'Along one inside edge.' }],
  rectangle: [
    { key: 'length', label: 'Length', hint: 'Along the longer inside edge.' },
    { key: 'width', label: 'Width', hint: 'Along the shorter inside edge.' },
  ],
};
const DEPTH_FIELD = { key: 'depth' as const, label: 'Depth', hint: 'Inside, from the base to the rim.' };

export function TinScreen({ airFryer, initial, onBack, onContinue }: Props) {
  const { drawer } = airFryer;
  const owned = initial?.owned ? initial.tin : null;
  const [situation, setSituation] = useState<Situation | null>(initial ? (initial.owned ? 'have' : 'need') : null);
  const [shape, setShape] = useState<Shape | null>(owned?.shape ?? null);
  const [unit, setUnit] = useState<LengthUnit>('cm');
  const [values, setValues] = useState<Partial<Record<Field, string>>>(() => (owned ? tinValues(owned) : {}));
  const [errors, setErrors] = useState<Partial<Record<Field | 'situation' | 'shape', string | null>>>({});
  const [checked, setChecked] = useState<{ tin: Tin; fit: FitResult } | null>(() =>
    owned ? { tin: owned, fit: checkFit(owned, drawer) } : null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const recommendations = recommendTins(drawer);

  function edit(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setChecked(null);
  }

  function readTin(): Tin {
    const cm = (f: Field) => toCm(parseMeasurement(values[f] ?? '')!, unit);
    const depthCm = cm('depth');
    switch (shape!) {
      case 'round':
        return { shape: 'round', diameterCm: cm('diameter'), depthCm };
      case 'square':
        return { shape: 'square', sideCm: cm('side'), depthCm };
      case 'rectangle':
        return { shape: 'rectangle', lengthCm: cm('length'), widthCm: cm('width'), depthCm };
    }
  }

  function check(e: FormEvent) {
    e.preventDefault();
    if (checked?.fit.fits) {
      onContinue({ tin: checked.tin, label: describeTin(checked.tin), owned: true });
      return;
    }
    const next: typeof errors = {};
    if (!situation) next.situation = 'Choose whether you have a tin.';
    if (situation === 'have' && !shape) next.shape = 'Choose the shape of your tin.';
    if (situation === 'have' && shape) {
      for (const f of [...FIELDS[shape], DEPTH_FIELD]) next[f.key] = validateLength(values[f.key] ?? '', unit, f.label);
    }
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .field--error input')?.focus(),
      );
      return;
    }
    if (situation === 'have') {
      const tin = readTin();
      setChecked({ tin, fit: checkFit(tin, drawer) });
    }
  }

  return (
    <>
      <ScreenHeading step="Step 2 of 4">Your tin</ScreenHeading>
      <p className="lede">
        Your {airFryer.label === 'Your air fryer' ? 'drawer' : `${airFryer.label} drawer`} is{' '}
        {formatCm(drawer.widthCm)} × {formatCm(drawer.lengthCm)}cm and {formatCm(drawer.heightCm)}cm high.
      </p>

      <form ref={formRef} onSubmit={check} noValidate>
        <Choice<Situation>
          legend="Do you have a tin you’d like to use?"
          name="situation"
          value={situation}
          error={errors.situation}
          onChange={(v) => {
            setSituation(v);
            setChecked(null);
          }}
          options={[
            { value: 'have', label: 'Yes, I have a tin' },
            { value: 'need', label: 'No, suggest one that fits' },
          ]}
        />

        {situation === 'have' && (
          <>
            <Choice<Shape>
              legend="Shape"
              name="shape"
              inline
              value={shape}
              error={errors.shape}
              onChange={(v) => {
                setShape(v);
                setChecked(null);
              }}
              options={[
                { value: 'round', label: 'Round' },
                { value: 'square', label: 'Square' },
                { value: 'rectangle', label: 'Loaf or rectangle' },
              ]}
            />
            {shape && (
              <>
                <Choice<LengthUnit>
                  legend="Measure in"
                  name="unit"
                  inline
                  value={unit}
                  onChange={(v) => {
                    setUnit(v);
                    setChecked(null);
                  }}
                  options={[
                    { value: 'cm', label: 'cm' },
                    { value: 'in', label: 'inches' },
                  ]}
                />
                {[...FIELDS[shape], DEPTH_FIELD].map((f) => (
                  <MeasureInput
                    key={`${shape}-${f.key}`}
                    name={f.key}
                    label={f.label}
                    hint={f.hint}
                    unit={unit}
                    value={values[f.key] ?? ''}
                    error={errors[f.key]}
                    onChange={(v) => edit(f.key, v)}
                  />
                ))}
              </>
            )}

            <div role="status" aria-live="polite">
              {checked && <FitMessage tin={checked.tin} fit={checked.fit} />}
            </div>
          </>
        )}

        {situation === 'need' && (
          <Recommendations
            recommendations={recommendations}
            onChoose={(tin, label) => onContinue({ tin, label, owned: false })}
          />
        )}

        <div className="actions">
          {situation !== 'need' && (
            <button type="submit" className="button">
              {checked?.fit.fits ? 'Continue' : 'Check it fits'}
            </button>
          )}
          <button type="button" className="button button--secondary" onClick={onBack}>
            Back
          </button>
        </div>
      </form>
    </>
  );
}

/** Fills the form from a tin chosen earlier. */
function tinValues(tin: Tin): Partial<Record<Field, string>> {
  const depth = tin.depthCm !== undefined ? { depth: formatCm(tin.depthCm) } : {};
  switch (tin.shape) {
    case 'round':
      return { diameter: formatCm(tin.diameterCm), ...depth };
    case 'square':
      return { side: formatCm(tin.sideCm), ...depth };
    case 'rectangle':
      return { length: formatCm(tin.lengthCm), width: formatCm(tin.widthCm), ...depth };
  }
}

function FitMessage({ tin, fit }: { tin: Tin; fit: FitResult }) {
  if (fit.fits) {
    return (
      <div className="notice notice--good">
        <p className="notice-title">
          <span aria-hidden="true">✓ </span>Your tin fits
        </p>
        <p>Your {describeTin(tin)} tin has room around it and space for the cake to rise.</p>
      </div>
    );
  }
  return (
    <div className="notice notice--problem">
      <p className="notice-title">
        <span aria-hidden="true">✕ </span>This tin won’t fit
      </p>
      <ul>
        {fit.problems.includes('too-wide') && (
          <li>It’s too wide. Leave about {SIDE_CLEARANCE_CM}cm around the tin so air can flow and you can lift it out.</li>
        )}
        {fit.problems.includes('too-tall') && (
          <li>
            It’s too deep. Tins up to {formatCm(fit.maxTinDepthCm)}cm deep leave enough space under the heating
            element.
          </li>
        )}
      </ul>
      <p>Try a smaller tin, or choose “No, suggest one that fits”.</p>
    </div>
  );
}

function Recommendations({
  recommendations,
  onChoose,
}: {
  recommendations: ReturnType<typeof recommendTins>;
  onChoose: (tin: Tin, label: string) => void;
}) {
  if (recommendations.length === 0) {
    return (
      <div className="notice notice--problem">
        <p className="notice-title">We couldn’t find a standard tin that fits</p>
        <p>Your drawer is smaller than the usual cake tins. Check your measurements, or try ramekins for now.</p>
      </div>
    );
  }
  return (
    <section aria-labelledby="recommend-heading">
      <h2 id="recommend-heading">Tins that fit</h2>
      <ul className="tin-list">
        {recommendations.map(({ standard, maxDepthCm, shopLinks }) => (
          <li key={standard.label} className="tin-card">
            <h3>{standard.label}</h3>
            <p className="hint">
              Choose one {standard.tin.depthCm}–{formatCm(Math.min(maxDepthCm, 10))}cm deep.
            </p>
            <p className="shop-label">Search for one at:</p>
            <ul className="shop-links">
              {shopLinks.map((link) => (
                <li key={link.retailer}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.retailer}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" className="button" onClick={() => onChoose(standard.tin, standard.label)}>
              Use this size<span className="visually-hidden">: {standard.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
