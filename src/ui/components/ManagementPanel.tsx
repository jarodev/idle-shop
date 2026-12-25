import { ORDERS, SHOP_MANAGEMENT, STAGES } from '../../game/content';
import {
  canAcceptOrder,
  canCompleteOrder,
  canStartCampaign,
  canBuyShopManagement,
  customerSatisfaction,
  getActiveManagementEvent,
  getStage,
  getTimeUntilNextManagementEvent,
  isOrderUnlocked,
  isShopManagementUnlocked,
  isTheftUnlocked,
  orderAmount,
  orderReward,
  shopManagementCost,
  theftProtection,
} from '../../game/engine';
import {
  formatDuration,
  formatMoney,
  formatNumber,
  formatPercent,
} from '../../game/format';
import type {
  GameState,
  OrderId,
  ShopManagementId,
} from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface ManagementPanelProps {
  state: GameState;
  onBuy: (managementId: ShopManagementId) => void;
  onStartCampaign: () => void;
  onAcceptOrder: (orderId: OrderId) => void;
  onCompleteOrder: () => void;
}

export function ManagementPanel({
  state,
  onBuy,
  onStartCampaign,
  onAcceptOrder,
  onCompleteOrder,
}: ManagementPanelProps) {
  const event =
    getStage(state).level >= 3
      ? getActiveManagementEvent(state.stats.playTime)
      : null;
  const campaignActive = state.campaignUntil > state.stats.playTime;
  const activeOrder = state.activeOrder;
  const activeOrderDefinition = activeOrder
    ? ORDERS.find((order) => order.id === activeOrder.id)
    : null;

  return (
    <CollapsiblePanel
      id="management-heading"
      title="🛍️ Ladenmanagement"
      subtitle="Service, Atmosphäre, Fläche und Kampagnen machen den Laden attraktiver."
      summary={
        <>
          <PanelSummaryItem
            label="Kundenzufriedenheit"
            value={`${formatNumber(customerSatisfaction(state) * 100, 0)} %`}
          />
          <PanelSummaryItem
            label="Marketing"
            value={campaignActive ? 'Kampagne aktiv' : 'Keine Kampagne'}
          />
          <PanelSummaryItem
            label="Sonderauftrag"
            value={activeOrderDefinition ? activeOrderDefinition.name : 'Keiner aktiv'}
          />
          <PanelSummaryItem
            label="Laden-Event"
            value={event ? event.name : 'Normaler Betrieb'}
          />
          {isTheftUnlocked(state) && (
            <PanelSummaryItem
              label="Diebstahlschutz"
              value={formatPercent(theftProtection(state))}
            />
          )}
        </>
      }
      headerExtra={
        <span className="badge badge--accent">
          Zufriedenheit {formatNumber(customerSatisfaction(state) * 100, 0)} %
        </span>
      }
    >

      <div className="management-event">
        <strong>{event ? `${event.icon} ${event.name}` : '🌤️ Normaler Betrieb'}</strong>
        <span>
          {event
            ? event.description
            : `Nächstes Event in ${formatDuration(
                getTimeUntilNextManagementEvent(state.stats.playTime),
              )}`}
        </span>
      </div>

      <div className="card-grid">
        {SHOP_MANAGEMENT.map((entry) => {
          const level = state.management[entry.id] ?? 0;
          const unlocked = isShopManagementUnlocked(state, entry.id);
          const affordable = canBuyShopManagement(state, entry.id);
          const requiredStage = STAGES.find((stage) => stage.level === entry.unlockLevel);
          return (
            <article
              key={entry.id}
              className={`card ${unlocked && affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{entry.icon}</span>
                <div className="card__heading">
                  <h3 className="card__title">{entry.name}</h3>
                  <span className="badge">{unlocked ? `Stufe ${level}` : 'Gesperrt'}</span>
                </div>
              </div>
              <p className="card__text">{entry.description}</p>
              {entry.effect === 'theftProtection' && (
                <p className="card__bonus">
                  Aktueller Diebstahlschutz: {formatPercent(theftProtection(state))}
                </p>
              )}
              <button
                type="button"
                className="buy-button"
                disabled={!unlocked || !affordable}
                onClick={() => onBuy(entry.id)}
              >
                <span>
                  {unlocked
                    ? 'Ausbauen'
                    : requiredStage
                      ? `Ab ${requiredStage.name}`
                      : 'Gesperrt'}
                </span>
                <strong>{formatMoney(shopManagementCost(state, entry.id))}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <div className="management-actions">
        <button
          type="button"
          className="buy-button"
          disabled={!canStartCampaign(state)}
          onClick={onStartCampaign}
        >
          <span>{campaignActive ? 'Kampagne aktiv' : 'Marketingkampagne starten'}</span>
          <strong>{campaignActive ? '×1,5 Nachfrage' : formatMoney(500)}</strong>
        </button>
      </div>

      <h3 className="management-title">Sonderaufträge</h3>
      {activeOrder && activeOrderDefinition ? (
        <div className="active-order">
          <strong>
            {activeOrderDefinition.icon} {activeOrderDefinition.name}
          </strong>
          <span>
            Noch {formatDuration(activeOrder.deadline - state.stats.playTime)} ·{' '}
            {formatNumber(orderAmount(state, activeOrder.id))} Ware ·{' '}
            {formatMoney(orderReward(state, activeOrder.id))}
          </span>
          <button
            type="button"
            className="buy-button"
            disabled={!canCompleteOrder(state)}
            onClick={onCompleteOrder}
          >
            <span>Auftrag abschließen</span>
            <strong>{formatMoney(orderReward(state, activeOrder.id))}</strong>
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {ORDERS.map((order) => {
            const unlocked = isOrderUnlocked(state, order.id);
            const accepted = canAcceptOrder(state, order.id);
            return (
              <article key={order.id} className={`card ${accepted ? 'card--affordable' : ''}`}>
                <div className="card__head">
                  <span className="card__icon" aria-hidden="true">{order.icon}</span>
                  <div className="card__heading">
                    <h4 className="card__title">{order.name}</h4>
                    <span className="badge">
                      {state.ordersCompleted[order.id] ?? 0} erfüllt
                    </span>
                  </div>
                </div>
                <p className="card__text">{order.description}</p>
                <p className="card__bonus">
                  {formatNumber(orderAmount(state, order.id))} Ware ·{' '}
                  {formatMoney(orderReward(state, order.id))}
                </p>
                <button
                  type="button"
                  className="buy-button"
                  disabled={!unlocked || !accepted}
                  onClick={() => onAcceptOrder(order.id)}
                >
                  <span>{unlocked ? 'Annehmen' : 'Noch gesperrt'}</span>
                  <strong>{formatDuration(order.durationSeconds)}</strong>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </CollapsiblePanel>
  );
}
