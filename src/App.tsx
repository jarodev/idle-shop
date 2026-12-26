import {
  getNextStage,
  getStage,
  getStageProgress,
  totalIncomePerSecond,
} from './game/engine';
import { CustomerPanel } from './ui/components/CustomerPanel';
import { ConsolidationPanel } from './ui/components/ConsolidationPanel';
import { JourneyPanel } from './ui/components/JourneyPanel';
import { ManagementPanel } from './ui/components/ManagementPanel';
import { M6Panel } from './ui/components/M6Panel';
import { OfflineModal } from './ui/components/OfflineModal';
import { ProducersPanel } from './ui/components/ProducersPanel';
import { ProcessorsPanel } from './ui/components/ProcessorsPanel';
import { ShopPanel } from './ui/components/ShopPanel';
import { SuppliersPanel } from './ui/components/SuppliersPanel';
import { StageUpToast } from './ui/components/StageUpToast';
import { TeamPanel } from './ui/components/TeamPanel';
import { TheftToast } from './ui/components/TheftToast';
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

  const handlePrestige = () => {
    const confirmed = window.confirm(
      'Möchtest du wirklich neu gründen? Dein aktueller Fortschritt wird zurückgesetzt, Neugründungspunkte bleiben erhalten.',
    );
    if (confirmed) game.prestige();
  };

  return (
    <div className={`app ${state.m6.settings.graphicsEnabled ? '' : 'app--graphics-off'}`}>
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
        onExport={game.exportGame}
        onImport={game.importGame}
      />

      <main className="layout">
        <div className="main-column">
          <ShopPanel
            state={state}
            onHarvest={game.harvest}
            onBuyQuality={game.buyQuality}
            onSetQuality={game.setQuality}
            onStartDiscount={game.startDiscount}
          />
          <ProducersPanel
            state={state}
            onBuy={game.buyProducer}
            onTogglePause={game.toggleProducerPause}
          />
          <ProcessorsPanel
            state={state}
            onBuy={game.buyProcessor}
            onTogglePause={game.toggleProcessorPause}
          />
          <SuppliersPanel
            state={state}
            onBuy={game.buySupplier}
            onTogglePause={game.toggleSupplierPause}
          />
          <TeamPanel state={state} onBuy={game.buyStaff} />
          <UpgradesPanel state={state} onBuy={game.buyUpgrade} />
          <ManagementPanel
            state={state}
            onBuy={game.buyShopManagement}
            onStartCampaign={game.startCampaign}
            onAcceptOrder={game.acceptOrder}
            onCompleteOrder={game.completeOrder}
          />
          <ConsolidationPanel
            state={state}
            onBuyBranch={game.buyBranch}
            onDeliverContract={game.deliverContract}
            onBuyResearch={game.buyResearch}
            onPrestige={handlePrestige}
          />
          <M6Panel
            state={state}
            onClaimQuest={game.claimQuest}
            onClaimAchievement={game.claimAchievement}
            onDismissTutorial={game.dismissTutorial}
            onSetSetting={game.setM6Setting}
          />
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

      {game.theftToast && (
        <TheftToast
          key={`${game.theftToast.at}-${game.theftToast.kind}-${game.theftToast.goodId ?? 'cash'}`}
          event={game.theftToast}
          onClose={game.dismissTheftToast}
        />
      )}

      {game.offlineReport && (
        <OfflineModal report={game.offlineReport} onClose={game.dismissOfflineReport} />
      )}
    </div>
  );
}
