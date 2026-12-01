import { useId, type ReactNode } from 'react';

interface Option<T extends string> {
  value: T;
  label: ReactNode;
  hint?: ReactNode;
}

interface Props<T extends string> {
  legend: ReactNode;
  name: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  inline?: boolean;
  error?: string | null;
}

/** A group of large radio buttons. */
export function Choice<T extends string>({ legend, name, options, value, onChange, inline, error }: Props<T>) {
  const id = useId();
  return (
    <fieldset className={`choice${inline ? ' choice--inline' : ''}${error ? ' field--error' : ''}`} aria-describedby={error ? `${id}-error` : undefined}>
      <legend>{legend}</legend>
      {error && (
        <p className="error" id={`${id}-error`}>
          <span className="visually-hidden">Error: </span>
          {error}
        </p>
      )}
      {options.map((option) => (
        <label key={option.value} className="choice-option">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="choice-text">
            <span className="choice-label">{option.label}</span>
            {option.hint && <span className="hint">{option.hint}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
