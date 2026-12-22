import { GOODS, STAGES } from '../../game/content';
import {
  clickYield,
  demandRate,
  isGoodUnlocked,
  priceOf,
  supplyRate,
} from '../../game/engine';
import { formatAmount, formatMoney, formatNumber } from '../../game/format';
import type { GameState } from '../../game/types';

interface ShopPanelProps {
  state: GameState;
  onHarvest: () => void;
}

export function ShopPanel({ state, onHarvest }: ShopPanelProps) {
  const yieldPerClick = clickYield(state);
  const unlockedGoods = GOODS.filter((good) => isGoodUnlocked(state, good.id));
  const lockedGoods = GOODS.filter((good) => !isGoodUnlocked(state, good.id));

  return (
    <section className="panel" aria-labelledby="shop-heading">
      <div className="panel__header">
        <div>
          <h2 id="shop-heading" className="panel__title">
            🏪 Hofladen
          </h2>
          <p className="panel__subtitle">
            Deine Ware verkauft sich automatisch, solange Kunden sie nachfragen.
          </p>
        </div>
        <button type="button" className="harvest-button" onClick={onHarvest}>
          <span className="harvest-button__main">🍎 Äpfel ernten</span>
          <span className="harvest-button__sub">+{formatNumber(yieldPerClick)} pro Klick</span>
        </button>
      </div>

      <ul className="goods-list">
        {unlockedGoods.map((good) => {
          const stock = state.stock[good.id] ?? 0;
          const production = supplyRate(state, good.id);
          const demand = demandRate(state, good.id);
          const price = priceOf(state, good.id);
          const idle = production <= 0 && stock <= 0;

          return (
            <li key={good.id} className={`good-row ${idle ? 'good-row--idle' : ''}`}>
              <span className="good-row__icon" aria-hidden="true">
                {good.icon}
              </span>
              <div className="good-row__main">
                <div className="good-row__head">
                  <strong>{good.name}</strong>
                  <span className="good-row__stock">Lager: {formatAmount(stock)}</span>
                </div>
                <div className="good-row__meta">
                  <span title="Erzeugte Menge pro Sekunde (inkl. Veredelung)">
                    Produktion {formatNumber(production)}/s
                  </span>
                  {good.processingOnly ? (
                    <span title="Wird nicht direkt verkauft, sondern nur verarbeitet">
                      Nur Veredelung
                    </span>
                  ) : (
                    <>
                      <span title="Nachfrage im Laden pro Sekunde">
                        Nachfrage {formatNumber(demand)}/s
                      </span>
                      <span title="Aktueller Verkaufspreis pro Stück">
                        Preis {formatMoney(price)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {lockedGoods.length > 0 && (
        <div className="locked-goods">
          <span className="locked-goods__label">🔒 Weitere Waren</span>
          <ul className="locked-goods__list">
            {lockedGoods.map((good) => {
              const unlockStage = STAGES.find((stage) => stage.level === good.unlockLevel);
              return (
                <li
                  key={good.id}
                  title={
                    unlockStage
                      ? `Ab ${unlockStage.name} (${formatMoney(unlockStage.threshold)} Gesamtumsatz)`
                      : undefined
                  }
                >
                  <span aria-hidden="true">{good.icon}</span> {good.name}
                  {unlockStage && (
                    <span className="locked-goods__stage">
                      {' '}
                      ab {unlockStage.icon} {unlockStage.name}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
