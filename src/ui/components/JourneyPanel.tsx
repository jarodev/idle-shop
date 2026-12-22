import { STAGES } from '../../game/content';
import {
  branchesUnlockedAt,
  contractsUnlockedAt,
  customersUnlockedAt,
  getStage,
  goodsUnlockedAt,
  ordersUnlockedAt,
  processorsUnlockedAt,
  researchUnlockedAt,
  routesUnlockedAt,
  staffUnlockedAt,
  shopManagementUnlockedAt,
  suppliersUnlockedAt,
} from '../../game/engine';
import { formatDuration, formatMoney, formatNumber } from '../../game/format';
import type { GameState } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface JourneyPanelProps {
  state: GameState;
}

export function JourneyPanel({ state }: JourneyPanelProps) {
  const currentStage = getStage(state);

  return (
    <>
      <CollapsiblePanel
        id="journey-heading"
        title="🗺️ Dein Weg"
        subtitle="Steigender Gesamtumsatz bringt dich Stufe für Stufe weiter."
        summary={
          <>
            <PanelSummaryItem label="Aktuelle Ausbaustufe" value={`${currentStage.icon} ${currentStage.name}`} />
            <PanelSummaryItem label="Gesamtumsatz" value={formatMoney(state.totalEarned)} />
          </>
        }
      >

        <ol className="stage-list">
          {STAGES.map((stage) => {
            const reached = state.totalEarned >= stage.threshold;
            const current = stage.level === currentStage.level;
            const goods = goodsUnlockedAt(stage.level);
            const processors = processorsUnlockedAt(stage.level);
            const customers = customersUnlockedAt(stage.level);
            const staff = staffUnlockedAt(stage.level);
            const management = shopManagementUnlockedAt(stage.level);
            const orders = ordersUnlockedAt(stage.level);
            const branches = branchesUnlockedAt(stage.level);
            const routes = routesUnlockedAt(stage.level);
            const contracts = contractsUnlockedAt(stage.level);
            const research = researchUnlockedAt(stage.level);
            const suppliers = suppliersUnlockedAt(stage.level);
            const unlockParts = [
              ...goods.map((good) => `${good.icon} ${good.name}`),
              ...processors.map((processor) => `${processor.icon} ${processor.name}`),
              ...customers.map((customer) => `${customer.icon} ${customer.name}`),
              ...(staff.length > 0 ? ['👥 Team'] : []),
              ...management.map((entry) => `${entry.icon} ${entry.name}`),
              ...orders.map((order) => `${order.icon} ${order.name}`),
              ...branches.map((branch) => `${branch.icon} ${branch.name}`),
              ...routes.map((route) => `${route.icon} ${route.name}`),
              ...contracts.map((contract) => `${contract.icon} ${contract.name}`),
              ...research.map((entry) => `${entry.icon} ${entry.name}`),
              ...suppliers.map((supplier) => `${supplier.icon} ${supplier.name}`),
            ];

            return (
              <li
                key={stage.level}
                className={`stage-item ${reached ? 'stage-item--reached' : ''} ${
                  current ? 'stage-item--current' : ''
                }`}
                aria-current={current ? 'step' : undefined}
              >
                <span className="stage-item__icon" aria-hidden="true">
                  {stage.icon}
                </span>
                <div className="stage-item__body">
                  <div className="stage-item__head">
                    <strong>{stage.name}</strong>
                    {current && <span className="badge badge--accent">Aktuell</span>}
                  </div>
                  <span className="stage-item__meta">
                    {stage.threshold === 0
                      ? 'Start'
                      : `ab ${formatMoney(stage.threshold)} Umsatz`}
                  </span>
                  {stage.level > 0 && unlockParts.length > 0 && (
                    <span className="stage-item__unlock">Neu: {unlockParts.join(' · ')}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </CollapsiblePanel>

      <CollapsiblePanel
        id="stats-heading"
        title="📊 Zahlen & Fakten"
        summary={
          <>
            <PanelSummaryItem label="Gesamte Spielzeit" value={formatDuration(state.stats.playTime)} />
            <PanelSummaryItem label="Verkaufte Waren" value={formatNumber(state.stats.totalSold, 0)} />
            <PanelSummaryItem label="Ernten durch Klicks" value={formatNumber(state.stats.clicks, 0)} />
          </>
        }
      >

        <dl className="stats-list">
          <div>
            <dt>Spielzeit</dt>
            <dd>{formatDuration(state.stats.playTime)}</dd>
          </div>
          <div>
            <dt>Gesamtumsatz</dt>
            <dd>{formatMoney(state.totalEarned)}</dd>
          </div>
          <div>
            <dt>Verkaufte Waren</dt>
            <dd>{formatNumber(state.stats.totalSold, 0)}</dd>
          </div>
          <div>
            <dt>Ernten (Klicks)</dt>
            <dd>{formatNumber(state.stats.clicks, 0)}</dd>
          </div>
        </dl>
      </CollapsiblePanel>
    </>
  );
}
