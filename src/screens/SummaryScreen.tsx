import { ScreenHeading } from '../components/ScreenHeading';
import { formatCm } from '../components/units';
import { type ChosenAirFryer } from './AirFryerScreen';
import { type ChosenTin } from './TinScreen';

interface Props {
  airFryer: ChosenAirFryer;
  tin: ChosenTin;
  onBack: () => void;
  onStartAgain: () => void;
}

export function SummaryScreen({ airFryer, tin, onBack, onStartAgain }: Props) {
  const { drawer } = airFryer;
  return (
    <>
      <ScreenHeading step="Step 3 of 4">Your recipe</ScreenHeading>
      <dl className="summary">
        <div>
          <dt>Air fryer</dt>
          <dd>
            {airFryer.label}: {formatCm(drawer.widthCm)} × {formatCm(drawer.lengthCm)}cm,{' '}
            {formatCm(drawer.heightCm)}cm high
          </dd>
        </div>
        <div>
          <dt>Tin</dt>
          <dd>
            {tin.label}
            {tin.owned ? '' : ' (to buy)'}
          </dd>
        </div>
      </dl>
      <div className="notice">
        <p className="notice-title">Adding your recipe is coming next</p>
        <p>Soon you’ll paste a recipe, share a link or take a photo here, and get your scaled recipe card.</p>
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
