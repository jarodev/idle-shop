import {
  CUSTOMER_TYPES,
  GOODS,
  SHOP_PHASE_BY_ID,
  STAGES,
} from '../../game/content';
import {
  activeCustomerPeaks,
  getShopPhase,
  getTimeUntilNextPhase,
  isCustomerTypeUnlocked,
} from '../../game/engine';
import { formatDuration, formatMoney, formatNumber } from '../../game/format';
import type { GameState } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface CustomerPanelProps {
  state: GameState;
}

export function CustomerPanel({ state }: CustomerPanelProps) {
  const phase = getShopPhase(state.stats.playTime);
  const secondsLeft = Math.ceil(getTimeUntilNextPhase(state.stats.playTime));
  const activePeaks = activeCustomerPeaks(state);
  const unlockedCustomers = CUSTOMER_TYPES.filter((customer) =>
    isCustomerTypeUnlocked(state, customer.id),
  );
  const lockedCustomers = CUSTOMER_TYPES.filter(
    (customer) => !isCustomerTypeUnlocked(state, customer.id),
  );

  return (
    <CollapsiblePanel
      id="customers-heading"
      title="🧑‍🤝‍🧑 Kunden"
      subtitle="Jeder Kundentyp hat eigene Vorlieben."
      summary={
        <>
          <PanelSummaryItem label="Aktuelle Ladenphase" value={`${phase.icon} ${phase.name}`} />
          <PanelSummaryItem
            label="Aktive Stoßzeiten"
            value={
              activePeaks.length > 0
                ? activePeaks.map((customer) => customer.name).join(', ')
                : 'Keine'
            }
          />
          <PanelSummaryItem label="Freigeschaltete Kundentypen" value={`${unlockedCustomers.length}`} />
        </>
      }
    >

      <div className="phase-banner">
        <div className="phase-banner__head">
          <strong className="phase-banner__name">
            <span aria-hidden="true">{phase.icon}</span> {phase.name}
          </strong>
          <span className="phase-banner__time">noch {formatDuration(secondsLeft)}</span>
        </div>
        {activePeaks.length > 0 ? (
          <p className="phase-banner__detail">
            Stoßzeit:{' '}
            {activePeaks
              .map(
                (customer) =>
                  `${customer.icon} ${customer.name} ×${formatNumber(
                    customer.peak?.multiplier ?? 1,
                  )}`,
              )
              .join(' · ')}
          </p>
        ) : (
          <p className="phase-banner__detail">Ruhiger Betrieb – keine Stoßzeit.</p>
        )}
      </div>

      <ul className="customer-list">
        {unlockedCustomers.map((customer) => {
          const goods = GOODS.filter((good) => (customer.demand[good.id] ?? 0) > 0);
          const peakPhase = customer.peak ? SHOP_PHASE_BY_ID[customer.peak.phaseId] : null;

          return (
            <li key={customer.id} className="customer-row">
              <span className="customer-row__icon" aria-hidden="true">
                {customer.icon}
              </span>
              <div className="customer-row__body">
                <div className="customer-row__head">
                  <strong>{customer.name}</strong>
                  {customer.peak && peakPhase && (
                    <span
                      className="customer-row__peak"
                      title={`Stoßzeit: ${peakPhase.name} ×${formatNumber(
                        customer.peak.multiplier,
                      )}`}
                    >
                      {peakPhase.icon} ×{formatNumber(customer.peak.multiplier)}
                    </span>
                  )}
                </div>
                <p className="customer-row__text">{customer.description}</p>
                <div className="customer-row__prefs">
                  {goods.map((good) => (
                    <span key={good.id} className="customer-pref">
                      {good.icon} {good.name} {formatNumber(customer.demand[good.id] ?? 0)}/s
                    </span>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {lockedCustomers.length > 0 && (
        <div className="locked-customers">
          <span className="locked-customers__label">🔒 Weitere Kunden</span>
          <ul className="locked-customers__list">
            {lockedCustomers.map((customer) => {
              const unlockStage = STAGES.find((stage) => stage.level === customer.unlockLevel);
              return (
                <li
                  key={customer.id}
                  title={
                    unlockStage
                      ? `Ab ${unlockStage.name} (${formatMoney(unlockStage.threshold)} Gesamtumsatz)`
                      : undefined
                  }
                >
                  <span aria-hidden="true">{customer.icon}</span> {customer.name}
                  {unlockStage && (
                    <span className="locked-customers__stage">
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
    </CollapsiblePanel>
  );
}
