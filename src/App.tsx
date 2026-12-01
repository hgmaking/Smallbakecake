import { useState } from 'react';
import { AirFryerScreen, type ChosenAirFryer } from './screens/AirFryerScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { TinScreen, type ChosenTin } from './screens/TinScreen';

type Screen = 'home' | 'airfryer' | 'tin' | 'summary';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [airFryer, setAirFryer] = useState<ChosenAirFryer | null>(null);
  const [tin, setTin] = useState<ChosenTin | null>(null);

  function startAgain() {
    setAirFryer(null);
    setTin(null);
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
        {screen === 'home' && <HomeScreen onStart={() => setScreen('airfryer')} />}
        {screen === 'airfryer' && (
          <AirFryerScreen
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
            onBack={() => setScreen('airfryer')}
            onContinue={(chosen) => {
              setTin(chosen);
              setScreen('summary');
            }}
          />
        )}
        {screen === 'summary' && airFryer && tin && (
          <SummaryScreen
            airFryer={airFryer}
            tin={tin}
            onBack={() => setScreen('tin')}
            onStartAgain={startAgain}
          />
        )}
      </main>
    </div>
  );
}
