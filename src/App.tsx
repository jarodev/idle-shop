import {
  getNextStage,
  getStage,
  getStageProgress,
  totalIncomePerSecond,
} from './game/engine';
import { CustomerPanel } from './ui/components/CustomerPanel';
import { JourneyPanel } from './ui/components/JourneyPanel';
import { OfflineModal } from './ui/components/OfflineModal';
import { ProducersPanel } from './ui/components/ProducersPanel';
import { ProcessorsPanel } from './ui/components/ProcessorsPanel';
import { ShopPanel } from './ui/components/ShopPanel';
import { StageUpToast } from './ui/components/StageUpToast';
import { TeamPanel } from './ui/components/TeamPanel';
import { TopBar } from './ui/components/TopBar';
import { UpgradesPanel } from './ui/components/UpgradesPanel';
import { useGame } from './ui/useGame';

export default function App() {
  const game = useGame();
  const { state } = game;

  const stage = getStage(state);
  const nextStage = getNextStage(state);
  const stageProgress = getStageProgress(state);
  const incomePerSecond = totalIncomePerSecond(state);

  const handleReset = () => {
    const confirmed = window.confirm(
      'Möchtest du wirklich neu starten? Dein gesamter Fortschritt und Spielstand gehen verloren.',
    );
    if (confirmed) game.resetGame();
  };

  return (
    <div className="app">
      <TopBar
        state={state}
        incomePerSecond={incomePerSecond}
        stage={stage}
        nextStage={nextStage}
        stageProgress={stageProgress}
        lastSavedAt={game.lastSavedAt}
        saveFailed={game.saveFailed}
        onSave={game.saveNow}
        onReset={handleReset}
      />

      <main className="layout">
        <div className="main-column">
          <ShopPanel
            state={state}
            onHarvest={game.harvest}
            onBuyQuality={game.buyQuality}
          />
          <ProducersPanel state={state} onBuy={game.buyProducer} />
          <ProcessorsPanel state={state} onBuy={game.buyProcessor} />
          <TeamPanel state={state} onBuy={game.buyStaff} />
          <UpgradesPanel state={state} onBuy={game.buyUpgrade} />
        </div>

        <div className="side-column">
          <JourneyPanel state={state} />
          <CustomerPanel state={state} />
        </div>
      </main>

      <footer className="footer">
        <p>
          Idle Shop · Dein Fortschritt wird automatisch im Browser gespeichert – auch offline,
          bis zu 8 Stunden lang.
        </p>
      </footer>

      {game.stageUp && (
        <StageUpToast
          key={game.stageUp.level}
          stage={game.stageUp}
          onClose={game.dismissStageUp}
        />
      )}

      {game.offlineReport && (
        <OfflineModal report={game.offlineReport} onClose={game.dismissOfflineReport} />
      )}
    </div>
  );
}
