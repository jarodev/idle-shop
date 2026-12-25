import { GOOD_BY_ID, SUPPLIERS } from '../../game/content';
import {
  canBuySupplier,
  isSupplierUnlocked,
  supplierCost,
  supplierRate,
} from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type { GameState, SupplierId } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface SuppliersPanelProps {
  state: GameState;
  onBuy: (supplierId: SupplierId) => void;
  onTogglePause: (supplierId: SupplierId) => void;
}

export function SuppliersPanel({ state, onBuy, onTogglePause }: SuppliersPanelProps) {
  const activeLevels = SUPPLIERS.reduce(
    (total, supplier) => total + (state.suppliers[supplier.id] ?? 0),
    0,
  );
  const activeOutput = SUPPLIERS.reduce(
    (total, supplier) => total + supplierRate(state, supplier.id),
    0,
  );

  return (
    <CollapsiblePanel
      id="suppliers-heading"
      title="🚚 Zulieferer"
      subtitle="Großeinkäufe liefern Waren, die du nicht selbst erzeugst."
      summary={
        <>
          <PanelSummaryItem label="Ausgebaute Stufen" value={`${activeLevels}`} />
          <PanelSummaryItem label="Aktive Lieferung" value={`${formatNumber(activeOutput)}/s`} />
        </>
      }
    >
      <div className="card-grid">
        {SUPPLIERS.map((supplier) => {
          const level = state.suppliers[supplier.id] ?? 0;
          const unlocked = isSupplierUnlocked(state, supplier.id);
          const affordable = canBuySupplier(state, supplier.id);
          const good = GOOD_BY_ID[supplier.goodId];
          return (
            <article
              key={supplier.id}
              className={`card ${unlocked && affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{supplier.icon}</span>
                <div className="card__heading">
                  <h3 className="card__title">{supplier.name}</h3>
                  <span className="badge">{unlocked ? `Stufe ${level}` : 'Gesperrt'}</span>
                </div>
              </div>
              <p className="card__text">{supplier.description}</p>

              {unlocked && level > 0 && (
                <button
                  type="button"
                  className="pause-button"
                  aria-pressed={state.pausedSuppliers[supplier.id]}
                  onClick={() => onTogglePause(supplier.id)}
                >
                  {state.pausedSuppliers[supplier.id] ? '▶ Lieferung starten' : '⏸ Lieferung pausieren'}
                </button>
              )}
              <p className="card__bonus">
                Ware: {good.icon} {good.name} · {formatNumber(supplier.baseRate)}/s je Stufe
              </p>
              <button
                type="button"
                className="buy-button"
                disabled={!unlocked || !affordable}
                onClick={() => onBuy(supplier.id)}
              >
                <span>{level === 0 ? 'Beauftragen' : 'Ausbauen'}</span>
                <strong>{formatMoney(supplierCost(state, supplier.id))}</strong>
              </button>
            </article>
          );
        })}
      </div>
    </CollapsiblePanel>
  );
}
