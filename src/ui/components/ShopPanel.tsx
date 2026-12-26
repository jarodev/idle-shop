import {
  GOODS,
  GOOD_DISCOUNT_MAX_DURATION_SECONDS,
  GOOD_DISCOUNT_MAX_PERCENT,
  QUALITY_TIERS,
  STAGES,
} from '../../game/content';
import { useState } from 'react';
import {
  canBuyQuality,
  canStartDiscount,
  clickYield,
  demandRate,
  discountSecondsLeft,
  getStage,
  isGoodUnlocked,
  isQualityUnlocked,
  isDiscountActive,
  priceOf,
  qualityCost,
  qualityLevel,
  qualityTier,
  qualityUnlockedLevel,
  supplyRate,
} from '../../game/engine';
import {
  formatAmount,
  formatDuration,
  formatMoney,
  formatNumber,
} from '../../game/format';
import type { GameState, GoodId } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface ShopPanelProps {
  state: GameState;
  onHarvest: () => void;
  onBuyQuality: (goodId: GoodId) => void;
  onSetQuality: (goodId: GoodId, level: number) => void;
  onStartDiscount: (goodId: GoodId, percent: number, durationSeconds: number) => void;
}

function DiscountControls({
  goodId,
  active,
  secondsLeft,
  available,
  onStart,
}: {
  goodId: GoodId;
  active: boolean;
  secondsLeft: number;
  available: boolean;
  onStart: (goodId: GoodId, percent: number, durationSeconds: number) => void;
}) {
  const [percent, setPercent] = useState(20);
  const [duration, setDuration] = useState(120);

  return (
    <div className="good-row__discount">
      {active ? (
        <span className="discount-button discount-button--active">
          Rabatt aktiv · noch {formatDuration(secondsLeft)}
        </span>
      ) : (
        <>
          <label className="discount-field">
            <span>Rabatt</span>
            <input
              type="number"
              min={1}
              max={GOOD_DISCOUNT_MAX_PERCENT * 100}
              step={1}
              value={percent}
              onChange={(event) => setPercent(Number(event.target.value))}
            />
            <span>%</span>
          </label>
          <label className="discount-field">
            <span>Dauer</span>
            <input
              type="number"
              min={1}
              max={GOOD_DISCOUNT_MAX_DURATION_SECONDS}
              step={1}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
            />
            <span>s</span>
          </label>
          <button
            type="button"
            className="discount-button"
            disabled={
              !available ||
              !Number.isFinite(percent) ||
              percent <= 0 ||
              percent > GOOD_DISCOUNT_MAX_PERCENT * 100 ||
              !Number.isFinite(duration) ||
              duration <= 0 ||
              duration > GOOD_DISCOUNT_MAX_DURATION_SECONDS
            }
            onClick={() => onStart(goodId, percent / 100, duration)}
          >
            Rabatt starten
          </button>
        </>
      )}
    </div>
  );
}

export function ShopPanel({
  state,
  onHarvest,
  onBuyQuality,
  onSetQuality,
  onStartDiscount,
}: ShopPanelProps) {
  const stage = getStage(state);
  const yieldPerClick = clickYield(state);
  const unlockedGoods = GOODS.filter((good) => isGoodUnlocked(state, good.id));
  const lockedGoods = GOODS.filter((good) => !isGoodUnlocked(state, good.id));
  const stockTotal = unlockedGoods.reduce(
    (total, good) => total + (state.stock[good.id] ?? 0),
    0,
  );
  const harvestButton = (
    <button type="button" className="harvest-button" onClick={onHarvest}>
      <span className="harvest-button__main">🍎 Äpfel ernten</span>
      <span className="harvest-button__sub">+{formatNumber(yieldPerClick)} pro Klick</span>
    </button>
  );

  return (
    <CollapsiblePanel
      id="shop-heading"
      title={`${stage.icon} ${stage.name}`}
      subtitle="Deine Ware verkauft sich automatisch, solange Kunden sie nachfragen."
      summary={
        <>
          <PanelSummaryItem label="Freigeschaltete Waren" value={`${unlockedGoods.length}`} />
          <PanelSummaryItem label="Gesamtlager" value={`${formatAmount(stockTotal)} Einheiten`} />
          <PanelSummaryItem label="Ernte pro Klick" value={`+${formatNumber(yieldPerClick)} Äpfel`} />
        </>
      }
      headerExtra={harvestButton}
      collapsedAction={harvestButton}
    >

      <ul className="goods-list">
        {unlockedGoods.map((good) => {
          const stock = state.stock[good.id] ?? 0;
          const production = supplyRate(state, good.id);
          const demand = demandRate(state, good.id);
          const price = priceOf(state, good.id);
          const idle = production <= 0 && stock <= 0;
          const sellable = !good.processingOnly;
          const currentQuality = qualityLevel(state, good.id);
          const unlockedQuality = qualityUnlockedLevel(state, good.id);
          const currentTier = qualityTier(state, good.id);
          const nextTier = sellable ? QUALITY_TIERS[unlockedQuality + 1] : undefined;
          const qualityUnlocked = isQualityUnlocked(state);
          const qualityAffordable = canBuyQuality(state, good.id);
          const discountActive = isDiscountActive(state, good.id);
          const discountSeconds = discountSecondsLeft(state, good.id);
          const discountAvailable = canStartDiscount(state, good.id);

          return (
            <li
              key={good.id}
              className={`good-row good-row--unlocked ${idle ? 'good-row--idle' : ''}`}
            >
              <span className="good-row__icon" aria-hidden="true">
                {good.icon}
              </span>
              <div className="good-row__main">
                <div className="good-row__head">
                  <strong>{good.name}</strong>
                  <span className="good-row__head-meta">
                    {sellable && currentQuality > 0 && (
                      <span
                        className="quality-badge"
                        title={`${currentTier.name}: ${currentTier.description}`}
                      >
                        {currentTier.icon} {currentTier.name}
                      </span>
                    )}
                    <span className="good-row__stock">Lager: {formatAmount(stock)}</span>
                  </span>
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
                      <span
                        title="Automatischer Marktpreis: Vormittag 1×, Mittag 1,1×, Feierabend 1,2×"
                      >
                        Preis {formatMoney(price)}
                      </span>
                    </>
                  )}
                </div>
                {sellable && qualityUnlocked && (
                  <div className="good-row__quality">
                    <div
                      className="quality-tiers"
                      role="group"
                      aria-label={`Qualitätsstufe für ${good.name} wählen`}
                    >
                      {QUALITY_TIERS.slice(0, unlockedQuality + 1).map((tier) => (
                        <button
                          key={tier.level}
                          type="button"
                          className={`quality-button${
                            tier.level === currentQuality ? ' quality-button--active' : ''
                          }`}
                          aria-pressed={tier.level === currentQuality}
                          title={tier.description}
                          onClick={() => onSetQuality(good.id, tier.level)}
                        >
                          {tier.icon} {tier.name}
                        </button>
                      ))}
                    </div>
                    {nextTier ? (
                      <button
                        type="button"
                        className="quality-button quality-button--buy"
                        disabled={!qualityAffordable}
                        title={nextTier.description}
                        onClick={() => onBuyQuality(good.id)}
                      >
                        Auf {nextTier.icon} {nextTier.name} ·{' '}
                        {formatMoney(qualityCost(state, good.id))}
                      </button>
                    ) : (
                      <span className="quality-max">Beste Qualität freigeschaltet</span>
                    )}
                    {sellable && (
                      <DiscountControls
                        goodId={good.id}
                        active={discountActive}
                        secondsLeft={discountSeconds}
                        available={discountAvailable}
                        onStart={onStartDiscount}
                      />
                    )}
                  </div>
                )}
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
                    <>
                      <span className="locked-goods__stage">
                        {' '}
                        ab {unlockStage.icon} {unlockStage.name}
                      </span>
                      <span className="locked-goods__remaining">
                        {' '}
                        · Noch {formatMoney(unlockStage.threshold - state.totalEarned)} Umsatz
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </CollapsiblePanel>
  );
}
