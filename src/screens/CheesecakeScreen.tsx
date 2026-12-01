import { useId, useRef, useState } from 'react';
import { checkFit } from '../airfryer';
import { CardActions, CardNotes } from '../components/CardActions';
import { useWakeLock } from '../components/useWakeLock';
import { ScreenHeading } from '../components/ScreenHeading';
import { formatCm } from '../components/units';
import { BASQUE_CHEESECAKE as recipe } from '../recipes/basqueCheesecake';
import { type ChosenAirFryer } from './AirFryerScreen';
import { slug } from './ScaledScreen';

interface Props {
  airFryer: ChosenAirFryer;
  onChangeAirFryer: () => void;
  onHome: () => void;
}

export function CheesecakeScreen({ airFryer, onChangeAirFryer, onHome }: Props) {
  const fit = checkFit(recipe.tin, airFryer.drawer, recipe.headroomCm);
  const neededHeight = (recipe.tin.depthCm ?? 0) + recipe.headroomCm;
  const id = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const wakeLock = useWakeLock();
  const [notes, setNotes] = useState('');

  return (
    <>
      <div ref={cardRef} className="recipe-card">
        <ScreenHeading step="Bonus recipe">{recipe.title}</ScreenHeading>
        <p className="card-meta">
          <span>15cm round tin, at least 7.5cm deep</span>
          <span>
            Air fryer {recipe.temperatureC}°C · {recipe.minutes} min
          </span>
        </p>

        {fit.fits ? (
          <div className="notice notice--good">
            <p className="notice-title">
              <span aria-hidden="true">✓ </span>Fits your air fryer
            </p>
            <p>
              The tin fits your drawer, with room above for the cheesecake to puff up as it bakes.
            </p>
          </div>
        ) : (
          <div className="notice notice--problem">
            <p className="notice-title">
              <span aria-hidden="true">✕ </span>This may not fit your air fryer
            </p>
            <ul>
              {fit.problems.includes('too-wide') && <li>A 15cm tin is too wide for your drawer.</li>}
              {fit.problems.includes('too-tall') && (
                <li>
                  It needs about {formatCm(neededHeight)}cm of height: a 7.5cm deep tin plus {recipe.headroomCm}cm for the
                  cheesecake to rise. Your drawer is {formatCm(airFryer.drawer.heightCm)}cm high.
                </li>
              )}
            </ul>
          </div>
        )}

        <section aria-labelledby="cheesecake-ingredients">
          <h2 id="cheesecake-ingredients">Ingredients</h2>
          <ul className="scaled-list">
            {recipe.ingredients.map((i) => (
              <li key={i.name}>
                <span className="scaled-amount">{i.amount}</span> <span>{i.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cheesecake-method">
          <h2 id="cheesecake-method">Method</h2>
          <ol className="method">
            {recipe.method.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="notice notice--good">
            <p className="notice-title">It’s done when</p>
            <p>{recipe.doneWhen}</p>
          </div>
          <p>{recipe.serve}</p>
        </section>

        <p className="hint">
          <a href={recipe.credit.url} target="_blank" rel="noopener noreferrer">
            {recipe.credit.text}
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          . Tested in a Ninja Double Stack Pro.
        </p>
        <CardNotes id={`${id}-notes`} value={notes} onChange={setNotes} />
        <p className="card-footer">Small Bake.</p>
      </div>

      <CardActions cardRef={cardRef} fileName={slug(recipe.title)} title={recipe.title} wakeLock={wakeLock} />

      <div className="actions no-print">
        <button type="button" className="button button--secondary" onClick={onChangeAirFryer}>
          Change air fryer
        </button>
        <button type="button" className="button button--secondary" onClick={onHome}>
          Back to start
        </button>
      </div>
    </>
  );
}
