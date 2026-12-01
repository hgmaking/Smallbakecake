import { useId, useRef, useState, type FormEvent } from 'react';
import { Choice } from '../components/Choice';
import { ScreenHeading } from '../components/ScreenHeading';
import { photoToJpeg, readRecipe } from '../recipe/api';
import { type ParsedRecipe, type RecipeSource } from '../recipe/schema';

interface Props {
  onBack: () => void;
  onRead: (recipe: ParsedRecipe) => void;
}

type Method = 'text' | 'url' | 'photo';

export function RecipeScreen({ onBack, onRead }: Props) {
  const [method, setMethod] = useState<Method | null>(null);
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setProblem(null);
    let fieldError: string | null = null;
    if (!method) fieldError = 'Choose how you’d like to share your recipe.';
    else if (method === 'text' && text.trim().length < 20) fieldError = 'Paste the whole recipe, including the ingredients.';
    else if (method === 'url' && !/^https?:\/\/\S+\.\S+/i.test(url.trim())) {
      fieldError = 'Enter the full web address, starting with https://';
    } else if (method === 'photo' && !photo) fieldError = 'Choose or take a photo of the recipe.';
    setError(fieldError);
    if (fieldError) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .field--error input')?.focus(),
      );
      return;
    }

    setReading(true);
    try {
      let source: RecipeSource;
      if (method === 'text') source = { kind: 'text', text };
      else if (method === 'url') source = { kind: 'url', url: url.trim() };
      else source = { kind: 'image', ...(await photoToJpeg(photo!)) };
      const result = await readRecipe(source);
      if (result.ok) onRead(result.recipe);
      else setProblem(result.message);
    } catch {
      setProblem('We couldn’t open that photo. Try another one, or paste the recipe as text.');
    } finally {
      setReading(false);
    }
  }

  const fieldErrorFor = (m: Method) => (method === m && error ? error : null);

  return (
    <>
      <ScreenHeading step="Step 3 of 4">Your recipe</ScreenHeading>
      <p className="lede">Share the recipe you’d like to bake. You’ll check what we found before anything is scaled.</p>

      <form ref={formRef} onSubmit={submit} noValidate aria-busy={reading}>
        <Choice<Method>
          legend="How would you like to share it?"
          name="method"
          value={method}
          error={!method ? error : null}
          onChange={(m) => {
            setMethod(m);
            setError(null);
            setProblem(null);
          }}
          options={[
            { value: 'text', label: 'Paste the recipe' },
            { value: 'url', label: 'Website link' },
            { value: 'photo', label: 'Photo of a recipe', hint: 'From a cookbook, card or magazine.' },
          ]}
        />

        {method === 'text' && (
          <div className={`field${fieldErrorFor('text') ? ' field--error' : ''}`}>
            <label htmlFor={`${id}-text`}>Recipe</label>
            <p className="hint" id={`${id}-text-hint`}>
              Include the ingredients, and the tin size and method if you have them.
            </p>
            <FieldError id={`${id}-text-error`} message={fieldErrorFor('text')} />
            <textarea
              id={`${id}-text`}
              rows={10}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-invalid={fieldErrorFor('text') ? true : undefined}
              aria-describedby={`${id}-text-hint${fieldErrorFor('text') ? ` ${id}-text-error` : ''}`}
            />
          </div>
        )}

        {method === 'url' && (
          <div className={`field${fieldErrorFor('url') ? ' field--error' : ''}`}>
            <label htmlFor={`${id}-url`}>Web address</label>
            <p className="hint" id={`${id}-url-hint`}>
              Copy it from your browser’s address bar.
            </p>
            <FieldError id={`${id}-url-error`} message={fieldErrorFor('url')} />
            <input
              id={`${id}-url`}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://"
              className="wide"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-invalid={fieldErrorFor('url') ? true : undefined}
              aria-describedby={`${id}-url-hint${fieldErrorFor('url') ? ` ${id}-url-error` : ''}`}
            />
          </div>
        )}

        {method === 'photo' && (
          <div className={`field${fieldErrorFor('photo') ? ' field--error' : ''}`}>
            <label htmlFor={`${id}-photo`}>Photo</label>
            <p className="hint" id={`${id}-photo-hint`}>
              Take it straight on, in good light, with the ingredients in view.
            </p>
            <FieldError id={`${id}-photo-error`} message={fieldErrorFor('photo')} />
            <input
              id={`${id}-photo`}
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              aria-invalid={fieldErrorFor('photo') ? true : undefined}
              aria-describedby={`${id}-photo-hint${fieldErrorFor('photo') ? ` ${id}-photo-error` : ''}`}
            />
          </div>
        )}

        <div role="status" aria-live="polite">
          {reading && <p className="reading">Reading your recipe… this can take up to a minute.</p>}
          {problem && (
            <div className="notice notice--problem">
              <p className="notice-title">We couldn’t read that</p>
              <p>{problem}</p>
            </div>
          )}
        </div>

        <div className="actions">
          <button type="submit" className="button" disabled={reading}>
            {reading ? 'Reading…' : 'Read my recipe'}
          </button>
          <button type="button" className="button button--secondary" onClick={onBack} disabled={reading}>
            Back
          </button>
        </div>
      </form>
    </>
  );
}

function FieldError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p className="error" id={id}>
      <span className="visually-hidden">Error: </span>
      {message}
    </p>
  );
}
