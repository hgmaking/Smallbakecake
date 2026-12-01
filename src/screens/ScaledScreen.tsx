import { useState } from 'react';
import { Choice } from '../components/Choice';
import { ScreenHeading } from '../components/ScreenHeading';
import { type EggSize } from '../scaling/eggs';
import { scaleRecipe } from '../scaling/scaleRecipe';
import { type ChosenAirFryer } from './AirFryerScreen';
import { type CheckedRecipe } from './CheckScreen';
import { type ChosenTin } from './TinScreen';

interface Props {
  airFryer: ChosenAirFryer;
  tin: ChosenTin;
  recipe: CheckedRecipe;
  onBack: () => void;
  onStartAgain: () => void;
}

export function ScaledScreen({ airFryer, tin, recipe, onBack, onStartAgain }: Props) {
  const [bakerEggSize, setBakerEggSize] = useState<EggSize | 'any'>('any');
  const result = scaleRecipe({
    ingredients: recipe.ingredients,
    sourceTin: recipe.sourceTin,
    sourceTinCount: recipe.sourceTinCount,
    recipeEggSize: recipe.recipeEggSize,
    bakerEggSize: bakerEggSize === 'any' ? undefined : bakerEggSize,
    targetTin: tin.tin,
  });
  const hasEggs = result.eggs !== null;

  return (
    <>
      <ScreenHeading step="Step 4 of 4">{recipe.title || 'Your scaled recipe'}</ScreenHeading>
      <p className="lede">
        Scaled for your {tin.label} tin in the {airFryer.label === 'Your air fryer' ? 'air fryer' : airFryer.label}.
      </p>

      {hasEggs && (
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

      <section aria-labelledby="scaled-ingredients">
        <h2 id="scaled-ingredients">Ingredients</h2>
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

      <div className="notice">
        <p className="notice-title">Your recipe card is coming next</p>
        <p>
          Soon this becomes a recipe card with an air fryer time and temperature, when to check, and how to tell it’s
          done.
        </p>
      </div>

      <div className="actions">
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
