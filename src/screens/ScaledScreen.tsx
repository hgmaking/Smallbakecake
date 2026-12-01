import { useId, useRef, useState } from 'react';
import { checkFromMinutes, DONE_WHEN } from '../baking/airFryerSettings';
import { CardActions, CardNotes } from '../components/CardActions';
import { Choice } from '../components/Choice';
import { ScreenHeading } from '../components/ScreenHeading';
import { useWakeLock } from '../components/useWakeLock';
import { type EggSize } from '../scaling/eggs';
import { scaleRecipe } from '../scaling/scaleRecipe';
import { type ChosenAirFryer } from './AirFryerScreen';
import { type CheckedRecipe } from './RecipeScreen';
import { type ChosenTin } from './TinScreen';

interface Props {
  airFryer: ChosenAirFryer;
  tin: ChosenTin;
  recipe: CheckedRecipe;
  onBack: () => void;
  onStartAgain: () => void;
}

export function ScaledScreen({ airFryer, tin, recipe, onBack, onStartAgain }: Props) {
  const id = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const wakeLock = useWakeLock();
  const [notes, setNotes] = useState('');
  const [bakerEggSize, setBakerEggSize] = useState<EggSize | 'any'>('any');
  const result = scaleRecipe({
    ingredients: recipe.ingredients,
    sourceTin: recipe.sourceTin,
    sourceTinCount: recipe.sourceTinCount,
    recipeEggSize: recipe.recipeEggSize,
    bakerEggSize: bakerEggSize === 'any' ? undefined : bakerEggSize,
    targetTin: tin.tin,
  });
  const settings = recipe.airFryer;
  const checkFrom = checkFromMinutes(settings.minutes);
  const { fanTemperatureC, minutes: recipeMinutes } = recipe.recipeOven;
  const title = recipe.title || 'Your small bake';
  const fryerName = airFryer.label === 'Your air fryer' ? 'your air fryer' : `your ${airFryer.label}`;

  return (
    <>
      <div ref={cardRef} className="recipe-card">
        <ScreenHeading step="Your recipe card">{title}</ScreenHeading>
        <p className="card-meta">
          <span>{tin.label} tin</span>
          <span>
            Air fryer {settings.temperatureC}°C · {settings.minutes} min
          </span>
        </p>

        {result.eggs !== null && (
          <div className="no-capture">
            <Choice<EggSize | 'any'>
              legend="What size are your eggs?"
              name="baker-eggs"
              inline
              value={bakerEggSize}
              onChange={setBakerEggSize}
              options={[
                { value: 'any', label: 'Suggest a size' },
                { value: 'medium', label: 'Medium' },
                { value: 'large', label: 'Large' },
                { value: 'very large', label: 'Very large' },
              ]}
            />
          </div>
        )}

        <div role="status" aria-live="polite">
          {result.suggestions.length > 0 && (
            <div className="notice notice--problem">
              <p className="notice-title">Before you start</p>
              <ul>
                {result.suggestions.map((s) => (
                  <li key={s.kind}>{s.message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <section aria-labelledby={`${id}-ingredients`}>
          <h2 id={`${id}-ingredients`}>Ingredients</h2>
          <ul className="scaled-list">
            {result.ingredients.map((i) => (
              <li key={i.name}>
                {/* "2 large eggs" already names the ingredient. */}
                <span className="scaled-amount">{i.amount.text}</span>
                {i.amount.unit !== 'egg' && <span> {i.name}</span>}
              </li>
            ))}
            {recipe.unmeasured.map((name) => (
              <li key={name}>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby={`${id}-bake`}>
          <h2 id={`${id}-bake`}>Baking in {fryerName}</h2>
          <ol className="method bake-steps">
            <li>
              Heat the air fryer to <strong>{settings.temperatureC}°C</strong>.
            </li>
            <li>
              Bake for <strong>{settings.minutes} minutes</strong>.
            </li>
            <li>
              Keep the drawer closed until <strong>{checkFrom} minutes</strong>, then check it.
              Opening it earlier lets the heat out and the cake can sink.
            </li>
          </ol>
          <div className="notice notice--good">
            <p className="notice-title">It’s done when</p>
            <p>{DONE_WHEN}</p>
            <p className="hint">If it isn’t, give it 2 more minutes and check again.</p>
          </div>
          {fanTemperatureC !== null && recipeMinutes !== null && (
            <p className="hint">
              Your recipe says {fanTemperatureC}°C fan for {recipeMinutes} minutes. In the air fryer that’s 20°C cooler and
              10 minutes shorter.
            </p>
          )}
        </section>

        {recipe.method.length > 0 && (
          <section aria-labelledby={`${id}-method`}>
            <h2 id={`${id}-method`}>Method</h2>
            <p className="hint">Follow your recipe’s method, but bake in the air fryer as above instead of the oven.</p>
            <ol className="method">
              {recipe.method.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </section>
        )}

        <CardNotes id={`${id}-notes`} value={notes} onChange={setNotes} />
        <p className="card-footer">Small Bake.</p>
      </div>

      <CardActions cardRef={cardRef} fileName={slug(title)} title={title} wakeLock={wakeLock} />

      <div className="actions no-print">
        <button type="button" className="button button--secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="button button--secondary" onClick={onStartAgain}>
          Start again
        </button>
      </div>
    </>
  );
}

export function slug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'recipe-card'
  );
}
