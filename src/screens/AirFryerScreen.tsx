import { useRef, useState, type FormEvent } from 'react';
import { AIR_FRYER_MODELS, type Drawer } from '../airfryer';
import { Choice } from '../components/Choice';
import { MeasureInput } from '../components/MeasureInput';
import { ScreenHeading } from '../components/ScreenHeading';
import { formatCm, parseMeasurement, toCm, validateLength, type LengthUnit } from '../components/units';

export interface ChosenAirFryer {
  label: string;
  drawer: Drawer;
  /** Set when the baker picked a model from the list. */
  modelId?: string;
}

interface Props {
  /** Shown above the heading, e.g. "Step 1 of 4". */
  stepLabel?: string;
  /** The baker's earlier answer, so going back doesn't lose it. */
  initial?: ChosenAirFryer | null;
  onBack: () => void;
  onContinue: (airFryer: ChosenAirFryer) => void;
}

type Method = 'model' | 'measure';
type Dimension = 'width' | 'length' | 'height';

const DIMENSIONS: { key: Dimension; label: string; hint: string }[] = [
  { key: 'width', label: 'Width', hint: 'Inside the drawer, side to side, at the narrowest point.' },
  { key: 'length', label: 'Length', hint: 'Inside the drawer, front to back, at the narrowest point.' },
  {
    key: 'height',
    label: 'Height',
    hint: 'From where the tin will sit up to the heating element at the top.',
  },
];

export function AirFryerScreen({ stepLabel = 'Step 1 of 4', initial, onBack, onContinue }: Props) {
  const [method, setMethod] = useState<Method | null>(initial ? (initial.modelId ? 'model' : 'measure') : null);
  const [modelId, setModelId] = useState<string | null>(initial?.modelId ?? null);
  const [unit, setUnit] = useState<LengthUnit>('cm');
  const [values, setValues] = useState<Record<Dimension, string>>(() =>
    initial && !initial.modelId
      ? {
          width: formatCm(initial.drawer.widthCm),
          length: formatCm(initial.drawer.lengthCm),
          height: formatCm(initial.drawer.heightCm),
        }
      : { width: '', length: '', height: '' },
  );
  const [errors, setErrors] = useState<Partial<Record<Dimension | 'method' | 'model', string | null>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!method) next.method = 'Choose how you’d like to tell us about your air fryer.';
    if (method === 'model' && !modelId) next.model = 'Choose your air fryer model.';
    if (method === 'measure') {
      for (const d of DIMENSIONS) next[d.key] = validateLength(values[d.key], unit, d.label);
    }
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .field--error input')?.focus(),
      );
      return;
    }
    if (method === 'model') {
      const model = AIR_FRYER_MODELS.find((m) => m.id === modelId)!;
      onContinue({ label: `${model.brand} ${model.name}`, drawer: model.drawer, modelId: model.id });
    } else {
      const cm = (d: Dimension) => toCm(parseMeasurement(values[d])!, unit);
      onContinue({
        label: 'Your air fryer',
        drawer: { widthCm: cm('width'), lengthCm: cm('length'), heightCm: cm('height') },
      });
    }
  }

  return (
    <>
      <ScreenHeading step={stepLabel}>Your air fryer</ScreenHeading>
      <p className="lede">We need to know how much room there is for a tin.</p>

      <form ref={formRef} onSubmit={submit} noValidate>
        <Choice<Method>
          legend="How would you like to tell us?"
          name="method"
          value={method}
          onChange={setMethod}
          error={errors.method}
          options={[
            { value: 'model', label: 'Choose my model' },
            { value: 'measure', label: 'Enter measurements', hint: 'You’ll need a ruler or tape measure.' },
          ]}
        />

        {method === 'model' && (
          <>
            <Choice<string>
              legend="Your model"
              name="model"
              value={modelId}
              onChange={setModelId}
              error={errors.model}
              options={AIR_FRYER_MODELS.map((m) => ({
                value: m.id,
                label: `${m.brand} ${m.name}`,
                hint: `Drawer ${m.drawer.widthCm} × ${m.drawer.lengthCm}cm, ${m.drawer.heightCm}cm high`,
              }))}
            />
            <p className="hint">
              Don’t see yours?{' '}
              <button type="button" className="link-button" onClick={() => setMethod('measure')}>
                Enter measurements instead
              </button>
            </p>
          </>
        )}

        {method === 'measure' && (
          <>
            <Choice<LengthUnit>
              legend="Measure in"
              name="unit"
              inline
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'cm', label: 'cm' },
                { value: 'in', label: 'inches' },
              ]}
            />
            {DIMENSIONS.map((d) => (
              <MeasureInput
                key={d.key}
                name={d.key}
                label={d.label}
                hint={d.hint}
                unit={unit}
                value={values[d.key]}
                error={errors[d.key]}
                onChange={(v) => setValues((prev) => ({ ...prev, [d.key]: v }))}
              />
            ))}
          </>
        )}

        <div className="actions">
          <button type="submit" className="button">
            Continue
          </button>
          <button type="button" className="button button--secondary" onClick={onBack}>
            Back
          </button>
        </div>
      </form>
    </>
  );
}
