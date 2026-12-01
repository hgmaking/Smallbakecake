import { useState } from 'react';
import { type ParsedRecipe } from './recipe/schema';
import { AirFryerScreen, type ChosenAirFryer } from './screens/AirFryerScreen';
import { CheckScreen, type CheckedRecipe } from './screens/CheckScreen';
import { CheesecakeScreen } from './screens/CheesecakeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RecipeScreen } from './screens/RecipeScreen';
import { ScaledScreen } from './screens/ScaledScreen';
import { TinScreen, type ChosenTin } from './screens/TinScreen';

type Screen = 'home' | 'airfryer' | 'tin' | 'recipe' | 'check' | 'scaled' | 'cheesecake-airfryer' | 'cheesecake';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [airFryer, setAirFryer] = useState<ChosenAirFryer | null>(null);
  const [tin, setTin] = useState<ChosenTin | null>(null);
  const [parsed, setParsed] = useState<ParsedRecipe | null>(null);
  const [checked, setChecked] = useState<CheckedRecipe | null>(null);

  function startAgain() {
    setAirFryer(null);
    setTin(null);
    setParsed(null);
    setChecked(null);
    setScreen('home');
  }

  return (
    <div className="page">
      <header className="site-header">
        <p className="wordmark">
          Small Bake<span className="wordmark-dot" aria-hidden="true">.</span>
        </p>
      </header>
      <main id="main">
        {screen === 'home' && (
          <HomeScreen
            onStart={() => setScreen('airfryer')}
            onCheesecake={() => setScreen(airFryer ? 'cheesecake' : 'cheesecake-airfryer')}
          />
        )}
        {screen === 'cheesecake-airfryer' && (
          <AirFryerScreen
            stepLabel="Bonus recipe"
            initial={airFryer}
            onBack={() => setScreen('home')}
            onContinue={(chosen) => {
              setAirFryer(chosen);
              setScreen('cheesecake');
            }}
          />
        )}
        {screen === 'cheesecake' && airFryer && (
          <CheesecakeScreen
            airFryer={airFryer}
            onChangeAirFryer={() => setScreen('cheesecake-airfryer')}
            onHome={() => setScreen('home')}
          />
        )}
        {screen === 'airfryer' && (
          <AirFryerScreen
            initial={airFryer}
            onBack={() => setScreen('home')}
            onContinue={(chosen) => {
              setAirFryer(chosen);
              setScreen('tin');
            }}
          />
        )}
        {screen === 'tin' && airFryer && (
          <TinScreen
            airFryer={airFryer}
            initial={tin}
            onBack={() => setScreen('airfryer')}
            onContinue={(chosen) => {
              setTin(chosen);
              setScreen('recipe');
            }}
          />
        )}
        {screen === 'recipe' && (
          <RecipeScreen
            onBack={() => setScreen('tin')}
            onRead={(recipe) => {
              setParsed(recipe);
              setScreen('check');
            }}
          />
        )}
        {screen === 'check' && parsed && tin && (
          <CheckScreen
            recipe={parsed}
            tin={tin}
            onBack={() => setScreen('recipe')}
            onConfirm={(recipe) => {
              setChecked(recipe);
              setScreen('scaled');
            }}
          />
        )}
        {screen === 'scaled' && airFryer && tin && checked && (
          <ScaledScreen
            airFryer={airFryer}
            tin={tin}
            recipe={checked}
            onBack={() => setScreen('check')}
            onStartAgain={startAgain}
          />
        )}
      </main>
    </div>
  );
}
