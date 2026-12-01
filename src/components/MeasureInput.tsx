import { useId } from 'react';
import { type LengthUnit } from './units';

interface Props {
  label: string;
  hint?: string;
  unit: LengthUnit;
  value: string;
  error?: string | null;
  onChange: (value: string) => void;
  name: string;
}

export function MeasureInput({ label, hint, unit, value, error, onChange, name }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="error" id={errorId}>
          <span className="visually-hidden">Error: </span>
          {error}
        </p>
      )}
      <div className="measure">
        <input
          id={id}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="measure-unit" aria-hidden="true">
          {unit}
        </span>
      </div>
    </div>
  );
}
