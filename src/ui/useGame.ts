import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { OFFLINE_CAP_SECONDS } from '../game/content';
import {
  advance,
  acceptOrder,
  buyBranch,
  buyProcessor,
  buyProducer,
  buyQuality,
  buyShopManagement,
  buyResearch,
  buyRoute,
  buyStaff,
  buySupplier,
  buyUpgrade,
  completeOrder,
  createInitialState,
  getStage,
  harvest,
  deliverContract,
  prestigeReset,
  startCampaign,
  startDiscount,
  toggleProducerPause,
  toggleProcessorPause,
  toggleSupplierPause,
  type OfflineResult,
} from '../game/engine';
import { clearGame, loadGame, parseSave, saveGame, serializeSave } from '../game/save';
import type {
  GameState,
  BranchId,
  ContractId,
  GoodId,
  OrderId,
  ProducerId,
  ProcessorId,
  ResearchId,
  RouteId,
  StaffId,
  SupplierId,
  StageDefinition,
  ShopManagementId,
  UpgradeId,
} from '../game/types';

export const TICK_INTERVAL_MS = 100;
export const AUTOSAVE_INTERVAL_MS = 10_000;

interface BootState {
  state: GameState;
  offline: OfflineResult | null;
}

interface UiState {
  game: GameState;
  /** Ausbaustufe, die gerade neu erreicht wurde (für die Aufstiegs-Meldung). */
  stageUp: StageDefinition | null;
}

type UiAction =
  | { type: 'tick'; seconds: number }
  | { type: 'harvest' }
  | { type: 'buyProducer'; producerId: ProducerId }
  | { type: 'buyProcessor'; processorId: ProcessorId }
  | { type: 'buyQuality'; goodId: GoodId }
  | { type: 'startDiscount'; goodId: GoodId; percent: number; durationSeconds: number }
  | { type: 'buyUpgrade'; upgradeId: UpgradeId }
  | { type: 'buyStaff'; staffId: StaffId }
  | { type: 'buySupplier'; supplierId: SupplierId }
  | { type: 'toggleProducerPause'; producerId: ProducerId }
  | { type: 'toggleProcessorPause'; processorId: ProcessorId }
  | { type: 'toggleSupplierPause'; supplierId: SupplierId }
  | { type: 'buyShopManagement'; managementId: ShopManagementId }
  | { type: 'startCampaign' }
  | { type: 'acceptOrder'; orderId: OrderId }
  | { type: 'completeOrder' }
  | { type: 'buyBranch'; branchId: BranchId }
  | { type: 'buyRoute'; routeId: RouteId }
  | { type: 'deliverContract'; contractId: ContractId }
  | { type: 'buyResearch'; researchId: ResearchId }
  | { type: 'prestige' }
  | { type: 'dismissStageUp' }
  | { type: 'load'; game: GameState }
  | { type: 'reset'; game: GameState };

function uiReducer(ui: UiState, action: UiAction): UiState {
  switch (action.type) {
    case 'tick': {
      const game = advance(ui.game, action.seconds).state;
      const reached = getStage(game);
      const stageUp = reached.level > getStage(ui.game).level ? reached : ui.stageUp;
      return { game, stageUp };
    }
    case 'harvest':
      return { ...ui, game: harvest(ui.game) };
    case 'buyProducer':
      return { ...ui, game: buyProducer(ui.game, action.producerId) };
    case 'buyProcessor':
      return { ...ui, game: buyProcessor(ui.game, action.processorId) };
    case 'buyQuality':
      return { ...ui, game: buyQuality(ui.game, action.goodId) };
    case 'startDiscount':
      return {
        ...ui,
        game: startDiscount(ui.game, action.goodId, action.percent, action.durationSeconds),
      };
    case 'buyUpgrade':
      return { ...ui, game: buyUpgrade(ui.game, action.upgradeId) };
    case 'buyStaff':
      return { ...ui, game: buyStaff(ui.game, action.staffId) };
    case 'buySupplier':
      return { ...ui, game: buySupplier(ui.game, action.supplierId) };
    case 'toggleProducerPause':
      return { ...ui, game: toggleProducerPause(ui.game, action.producerId) };
    case 'toggleProcessorPause':
      return { ...ui, game: toggleProcessorPause(ui.game, action.processorId) };
    case 'toggleSupplierPause':
      return { ...ui, game: toggleSupplierPause(ui.game, action.supplierId) };
    case 'buyShopManagement':
      return { ...ui, game: buyShopManagement(ui.game, action.managementId) };
    case 'startCampaign':
      return { ...ui, game: startCampaign(ui.game) };
    case 'acceptOrder':
      return { ...ui, game: acceptOrder(ui.game, action.orderId) };
    case 'completeOrder':
      return { ...ui, game: completeOrder(ui.game) };
    case 'buyBranch':
      return { ...ui, game: buyBranch(ui.game, action.branchId) };
    case 'buyRoute':
      return { ...ui, game: buyRoute(ui.game, action.routeId) };
    case 'deliverContract':
      return { ...ui, game: deliverContract(ui.game, action.contractId) };
    case 'buyResearch':
      return { ...ui, game: buyResearch(ui.game, action.researchId) };
    case 'prestige':
      return { ...ui, game: prestigeReset(ui.game) };
    case 'dismissStageUp':
      return ui.stageUp ? { ...ui, stageUp: null } : ui;
    case 'load':
      return { game: action.game, stageUp: null };
    case 'reset':
      return { game: action.game, stageUp: null };
  }
}

function loadBootState(): BootState {
  const loaded = loadGame();
  if (!loaded) {
    return { state: createInitialState(), offline: null };
  }
  return { state: loaded.state, offline: loaded.offline };
}

/**
 * Verbindet die reine Spiel-Logik mit React:
 * Laden, Tick-Schleife, Aktionen und automatisches Speichern.
 */
export function useGame() {
  const [boot] = useState(loadBootState);
  const [ui, dispatch] = useReducer(
    uiReducer,
    boot,
    (initial: BootState): UiState => ({ game: initial.state, stageUp: null }),
  );
  const state = ui.game;
  const [offlineReport, setOfflineReport] = useState<OfflineResult | null>(boot.offline);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Laufende Spielzeit: alle 100 ms wird die vergangene Echtzeit simuliert.
  useEffect(() => {
    let last = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const seconds = Math.min((now - last) / 1000, OFFLINE_CAP_SECONDS);
      last = now;
      if (seconds > 0) {
        dispatch({ type: 'tick', seconds });
      }
    }, TICK_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, []);

  const persist = useCallback(() => {
    const ok = saveGame(stateRef.current);
    setSaveFailed(!ok);
    if (ok) setLastSavedAt(Date.now());
    return ok;
  }, []);

  // Automatisch speichern: regelmäßig sowie beim Verlassen/Verstecken der Seite.
  useEffect(() => {
    const interval = window.setInterval(persist, AUTOSAVE_INTERVAL_MS);
    const handlePageHide = () => {
      persist();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') persist();
    };

    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [persist]);

  const harvestNow = useCallback(() => {
    dispatch({ type: 'harvest' });
  }, []);

  const purchaseProducer = useCallback((producerId: ProducerId) => {
    dispatch({ type: 'buyProducer', producerId });
  }, []);

  const purchaseProcessor = useCallback((processorId: ProcessorId) => {
    dispatch({ type: 'buyProcessor', processorId });
  }, []);

  const purchaseQuality = useCallback((goodId: GoodId) => {
    dispatch({ type: 'buyQuality', goodId });
  }, []);

  const startGoodDiscount = useCallback(
    (goodId: GoodId, percent: number, durationSeconds: number) => {
      dispatch({ type: 'startDiscount', goodId, percent, durationSeconds });
    },
    [],
  );

  const purchaseUpgrade = useCallback((upgradeId: UpgradeId) => {
    dispatch({ type: 'buyUpgrade', upgradeId });
  }, []);

  const purchaseStaff = useCallback((staffId: StaffId) => {
    dispatch({ type: 'buyStaff', staffId });
  }, []);

  const purchaseSupplier = useCallback((supplierId: SupplierId) => {
    dispatch({ type: 'buySupplier', supplierId });
  }, []);

  const toggleProducer = useCallback((producerId: ProducerId) => {
    dispatch({ type: 'toggleProducerPause', producerId });
  }, []);

  const toggleProcessor = useCallback((processorId: ProcessorId) => {
    dispatch({ type: 'toggleProcessorPause', processorId });
  }, []);

  const toggleSupplier = useCallback((supplierId: SupplierId) => {
    dispatch({ type: 'toggleSupplierPause', supplierId });
  }, []);

  const purchaseShopManagement = useCallback((managementId: ShopManagementId) => {
    dispatch({ type: 'buyShopManagement', managementId });
  }, []);

  const startMarketingCampaign = useCallback(() => {
    dispatch({ type: 'startCampaign' });
  }, []);

  const acceptSpecialOrder = useCallback((orderId: OrderId) => {
    dispatch({ type: 'acceptOrder', orderId });
  }, []);

  const completeSpecialOrder = useCallback(() => {
    dispatch({ type: 'completeOrder' });
  }, []);

  const purchaseBranch = useCallback((branchId: BranchId) => {
    dispatch({ type: 'buyBranch', branchId });
  }, []);

  const purchaseRoute = useCallback((routeId: RouteId) => {
    dispatch({ type: 'buyRoute', routeId });
  }, []);

  const deliverContractNow = useCallback((contractId: ContractId) => {
    dispatch({ type: 'deliverContract', contractId });
  }, []);

  const purchaseResearch = useCallback((researchId: ResearchId) => {
    dispatch({ type: 'buyResearch', researchId });
  }, []);

  const prestigeNow = useCallback(() => {
    dispatch({ type: 'prestige' });
  }, []);

  const dismissOfflineReport = useCallback(() => {
    setOfflineReport(null);
  }, []);

  const dismissStageUp = useCallback(() => {
    dispatch({ type: 'dismissStageUp' });
  }, []);

  const resetGame = useCallback(() => {
    clearGame();
    const fresh = createInitialState();
    stateRef.current = fresh;
    dispatch({ type: 'reset', game: fresh });
    setOfflineReport(null);
    const ok = saveGame(fresh);
    setSaveFailed(!ok);
    if (ok) setLastSavedAt(Date.now());
  }, []);

  const exportGame = useCallback(() => {
    const raw = serializeSave(stateRef.current);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `idle-shop-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, []);

  const importGame = useCallback((raw: string): boolean => {
    const parsed = parseSave(raw);
    if (!parsed) return false;

    stateRef.current = parsed.state;
    dispatch({ type: 'load', game: parsed.state });
    setOfflineReport(null);
    const ok = saveGame(parsed.state);
    setSaveFailed(!ok);
    if (ok) setLastSavedAt(Date.now());
    return true;
  }, []);

  return {
    state,
    stageUp: ui.stageUp,
    offlineReport,
    lastSavedAt,
    saveFailed,
    harvest: harvestNow,
    buyProducer: purchaseProducer,
    buyProcessor: purchaseProcessor,
    buyQuality: purchaseQuality,
    startDiscount: startGoodDiscount,
    buyUpgrade: purchaseUpgrade,
    buyStaff: purchaseStaff,
    buySupplier: purchaseSupplier,
    toggleProducerPause: toggleProducer,
    toggleProcessorPause: toggleProcessor,
    toggleSupplierPause: toggleSupplier,
    buyShopManagement: purchaseShopManagement,
    startCampaign: startMarketingCampaign,
    acceptOrder: acceptSpecialOrder,
    completeOrder: completeSpecialOrder,
    buyBranch: purchaseBranch,
    buyRoute: purchaseRoute,
    deliverContract: deliverContractNow,
    buyResearch: purchaseResearch,
    prestige: prestigeNow,
    resetGame,
    exportGame,
    importGame,
    saveNow: persist,
    dismissOfflineReport,
    dismissStageUp,
  };
}
