import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { OFFLINE_CAP_SECONDS } from '../game/content';
import {
  advance,
  buyProcessor,
  buyProducer,
  buyQuality,
  buyStaff,
  buyUpgrade,
  createInitialState,
  getStage,
  harvest,
  type OfflineResult,
} from '../game/engine';
import { clearGame, loadGame, saveGame } from '../game/save';
import type {
  GameState,
  GoodId,
  ProducerId,
  ProcessorId,
  StaffId,
  StageDefinition,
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
  | { type: 'buyUpgrade'; upgradeId: UpgradeId }
  | { type: 'buyStaff'; staffId: StaffId }
  | { type: 'dismissStageUp' }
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
    case 'buyUpgrade':
      return { ...ui, game: buyUpgrade(ui.game, action.upgradeId) };
    case 'buyStaff':
      return { ...ui, game: buyStaff(ui.game, action.staffId) };
    case 'dismissStageUp':
      return ui.stageUp ? { ...ui, stageUp: null } : ui;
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

  const purchaseUpgrade = useCallback((upgradeId: UpgradeId) => {
    dispatch({ type: 'buyUpgrade', upgradeId });
  }, []);

  const purchaseStaff = useCallback((staffId: StaffId) => {
    dispatch({ type: 'buyStaff', staffId });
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
    buyUpgrade: purchaseUpgrade,
    buyStaff: purchaseStaff,
    resetGame,
    saveNow: persist,
    dismissOfflineReport,
    dismissStageUp,
  };
}
