import { UPGRADES } from '../../game/content';
import { upgradeCost } from '../../game/engine';
import { formatBonusPercent, formatMoney, formatNumber } from '../../game/format';
import type { GameState, UpgradeDefinition, UpgradeId } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface UpgradesPanelProps {
  state: GameState;
  onBuy: (upgradeId: UpgradeId) => void;
}

function currentBonusText(state: GameState, upgrade: UpgradeDefinition): string {
  const level = state.upgrades[upgrade.id] ?? 0;
  const total = level * upgrade.effectPerLevel;

  switch (upgrade.effect) {
    case 'priceMultiplier':
      return `Aktuell: ${formatBonusPercent(total)} Verkaufspreis`;
    case 'demandMultiplier':
      return `Aktuell: ${formatBonusPercent(total)} Nachfrage`;
    case 'clickYield':
      return `Aktuell: +${formatNumber(total)} Äpfel pro Ernte`;
    case 'storageCapacity':
      return `Aktuell: +${formatNumber(total)} Lagerplätze`;
  }
}

export function UpgradesPanel({ state, onBuy }: UpgradesPanelProps) {
  const levels = UPGRADES.reduce(
    (total, upgrade) => total + (state.upgrades[upgrade.id] ?? 0),
    0,
  );
  const activeCount = UPGRADES.filter(
    (upgrade) => (state.upgrades[upgrade.id] ?? 0) > 0,
  ).length;
  const affordableCount = UPGRADES.filter(
    (upgrade) => state.money >= upgradeCost(state, upgrade.id),
  ).length;
  return (
    <CollapsiblePanel
      id="upgrades-heading"
      title="🛠️ Ausbau"
      subtitle="Verbessere Laden und Werkzeug – die Boni wirken dauerhaft."
      summary={
        <>
          <PanelSummaryItem label="Ausgebaute Stufen" value={`${levels}`} />
          <PanelSummaryItem label="Aktive Ausbauten" value={`${activeCount} von ${UPGRADES.length}`} />
          <PanelSummaryItem label="Jetzt kaufbar" value={`${affordableCount} Ausbauten`} />
        </>
      }
    >

      <div className="card-grid">
        {UPGRADES.map((upgrade) => {
          const level = state.upgrades[upgrade.id] ?? 0;
          const cost = upgradeCost(state, upgrade.id);
          const affordable = state.money >= cost;

          return (
            <article
              key={upgrade.id}
              className={`card ${affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">
                  {upgrade.icon}
                </span>
                <div className="card__heading">
                  <h3 className="card__title">{upgrade.name}</h3>
                  <span className="badge">Stufe {level}</span>
                </div>
              </div>

              <p className="card__text">{upgrade.description}</p>
              <p className="card__bonus">{currentBonusText(state, upgrade)}</p>

              <button
                type="button"
                className="buy-button"
                disabled={!affordable}
                onClick={() => onBuy(upgrade.id)}
              >
                <span>{level === 0 ? 'Kaufen' : 'Verbessern'}</span>
                <strong>{formatMoney(cost)}</strong>
              </button>
            </article>
          );
        })}
      </div>
    </CollapsiblePanel>
  );
}
