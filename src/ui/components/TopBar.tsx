import { formatMoney } from '../../game/format';
import type { GameState, StageDefinition } from '../../game/types';

interface TopBarProps {
  state: GameState;
  incomePerSecond: number;
  stage: StageDefinition;
  nextStage: StageDefinition | null;
  stageProgress: number;
  lastSavedAt: number | null;
  saveFailed: boolean;
  onSave: () => void;
  onReset: () => void;
}

export function TopBar({
  state,
  incomePerSecond,
  stage,
  nextStage,
  stageProgress,
  lastSavedAt,
  saveFailed,
  onSave,
  onReset,
}: TopBarProps) {
  const progressPercent = Math.round(stageProgress * 100);
  const savedLabel = lastSavedAt
    ? `Gespeichert ${new Date(lastSavedAt).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })}`
    : 'Auto-Speichern aktiv';

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="brand">
          <span className="brand__logo" aria-hidden="true">
            🧺
          </span>
          <div>
            <h1 className="brand__title">Idle Shop</h1>
            <p className="brand__subtitle">Vom Hofladen zum Handelskonzern</p>
          </div>
        </div>

        <div className="topbar__stats">
          <div className="stat stat--money">
            <span className="stat__label">Kasse</span>
            <strong className="stat__value">{formatMoney(state.money)}</strong>
            <span className="stat__hint">
              {incomePerSecond > 0 ? `+${formatMoney(incomePerSecond)}/s` : 'Noch kein Umsatz'}
            </span>
          </div>

          <div className="stat stat--stage">
            <span className="stat__label">Ausbaustufe</span>
            <strong className="stat__value">
              {stage.icon} {stage.name}
            </strong>
            <div
              className="progress"
              role="progressbar"
              aria-label="Fortschritt zur nächsten Ausbaustufe"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div className="progress__fill" style={{ width: `${stageProgress * 100}%` }} />
            </div>
            <span className="stat__hint">
              {nextStage
                ? `Noch ${formatMoney(nextStage.threshold - state.totalEarned)} bis ${nextStage.name}`
                : 'Höchste Ausbaustufe erreicht'}
            </span>
          </div>
        </div>

        <div className="topbar__actions">
          <span className={`save-state ${saveFailed ? 'save-state--error' : ''}`}>
            {saveFailed ? 'Speichern nicht möglich' : savedLabel}
          </span>
          <div className="topbar__buttons">
            <button type="button" className="button button--ghost" onClick={onSave}>
              Speichern
            </button>
            <button type="button" className="button button--ghost" onClick={onReset}>
              Neu starten
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
