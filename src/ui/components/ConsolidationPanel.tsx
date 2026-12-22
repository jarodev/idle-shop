import { BRANCHES, CONTRACTS, RESEARCH, ROUTES } from '../../game/content';
import {
  branchCost,
  branchIncomeRate,
  branchStorageCapacity,
  canBuyBranch,
  canBuyResearch,
  canBuyRoute,
  canDeliverContract,
  canPrestige,
  contractAmount,
  contractReward,
  getActiveMarketEvent,
  getStage,
  prestigeMultiplier,
  prestigePointsAvailable,
  researchCost,
  routeCost,
  routeTransferRate,
} from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type {
  BranchId,
  ContractId,
  GameState,
  ResearchId,
  RouteId,
} from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface ConsolidationPanelProps {
  state: GameState;
  onBuyBranch: (branchId: BranchId) => void;
  onBuyRoute: (routeId: RouteId) => void;
  onDeliverContract: (contractId: ContractId) => void;
  onBuyResearch: (researchId: ResearchId) => void;
  onPrestige: () => void;
}

export function ConsolidationPanel({
  state,
  onBuyBranch,
  onBuyRoute,
  onDeliverContract,
  onBuyResearch,
  onPrestige,
}: ConsolidationPanelProps) {
  const event =
    getStage(state).level >= 4 ? getActiveMarketEvent(state.stats.playTime) : null;
  const pointsAvailable = prestigePointsAvailable(state);
  const branchCount = BRANCHES.reduce(
    (total, branch) => total + (state.branches[branch.id] ?? 0),
    0,
  );

  return (
    <CollapsiblePanel
      id="consolidation-heading"
      title="🏢 Konzern"
      subtitle="Filialen, Handelsrouten, Verträge und Forschung erweitern deinen Handelskonzern."
      summary={
        <>
          <PanelSummaryItem label="Filialumsatz" value={`${formatMoney(branchIncomeRate(state))}/s`} />
          <PanelSummaryItem label="Ausgebaute Filialstufen" value={`${branchCount}`} />
          <PanelSummaryItem label="Verfügbare Prestige-Punkte" value={`${pointsAvailable}`} />
        </>
      }
      headerExtra={
        <span className="badge badge--accent">
          {event ? `${event.icon} ${event.name}` : '🌤️ Normaler Markt'}
        </span>
      }
    >

      <p className="consolidation-summary">
        Filialumsatz: <strong>{formatMoney(branchIncomeRate(state))}/s</strong>
        {' · '}Neugründungsbonus:{' '}
        <strong>{formatNumber((prestigeMultiplier(state) - 1) * 100, 1)} %</strong>
      </p>

      <h3 className="consolidation-title">Filialen</h3>
      <div className="card-grid">
        {BRANCHES.map((branch) => {
          const level = state.branches[branch.id] ?? 0;
          const affordable = canBuyBranch(state, branch.id);
          const cost = branchCost(state, branch.id);
          return (
            <article
              key={branch.id}
              className={`card ${affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{branch.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{branch.name}</h4>
                  <span className="badge">Stufe {level}</span>
                </div>
              </div>
              <p className="card__text">{branch.description}</p>
              <dl className="card__facts">
                <div>
                  <dt>Marktpreis</dt>
                  <dd>{formatNumber(branch.marketMultiplier)}×</dd>
                </div>
                <div>
                  <dt>Lager</dt>
                  <dd>{formatNumber(branchStorageCapacity(state, branch.id))} Plätze</dd>
                </div>
              </dl>
              <button
                type="button"
                className="buy-button"
                disabled={!affordable}
                onClick={() => onBuyBranch(branch.id)}
              >
                <span>{level === 0 ? 'Eröffnen' : 'Ausbauen'}</span>
                <strong>{formatMoney(cost)}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <h3 className="consolidation-title">Handelsrouten</h3>
      <div className="card-grid">
        {ROUTES.map((route) => {
          const level = state.routes[route.id] ?? 0;
          const affordable = canBuyRoute(state, route.id);
          return (
            <article
              key={route.id}
              className={`card ${affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{route.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{route.name}</h4>
                  <span className="badge">Stufe {level}</span>
                </div>
              </div>
              <p className="card__text">{route.description}</p>
              <p className="card__bonus">
                Transport: {formatNumber(routeTransferRate(state, route.id))}/s
              </p>
              <button
                type="button"
                className="buy-button"
                disabled={!affordable}
                onClick={() => onBuyRoute(route.id)}
              >
                <span>{level === 0 ? 'Einrichten' : 'Ausbauen'}</span>
                <strong>{formatMoney(routeCost(state, route.id))}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <h3 className="consolidation-title">Lieferverträge</h3>
      <div className="card-grid">
        {CONTRACTS.map((contract) => {
          const completed = state.contracts[contract.id] ?? 0;
          const deliverable = canDeliverContract(state, contract.id);
          return (
            <article key={contract.id} className={`card ${deliverable ? 'card--affordable' : ''}`}>
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{contract.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{contract.name}</h4>
                  <span className="badge">{completed} erfüllt</span>
                </div>
              </div>
              <p className="card__text">{contract.description}</p>
              <p className="card__bonus">
                Lieferung {formatNumber(contractAmount(state, contract.id))} · Vergütung{' '}
                {formatMoney(contractReward(state, contract.id))}
              </p>
              <button
                type="button"
                className="buy-button"
                disabled={!deliverable}
                onClick={() => onDeliverContract(contract.id)}
              >
                <span>Liefern</span>
                <strong>{formatMoney(contractReward(state, contract.id))}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <h3 className="consolidation-title">Forschung</h3>
      <div className="card-grid">
        {RESEARCH.map((research) => {
          const level = state.research[research.id] ?? 0;
          const affordable = canBuyResearch(state, research.id);
          return (
            <article
              key={research.id}
              className={`card ${affordable ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{research.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{research.name}</h4>
                  <span className="badge">Stufe {level}</span>
                </div>
              </div>
              <p className="card__text">{research.description}</p>
              <button
                type="button"
                className="buy-button"
                disabled={!affordable}
                onClick={() => onBuyResearch(research.id)}
              >
                <span>Erforschen</span>
                <strong>{formatMoney(researchCost(state, research.id))}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <div className="prestige-card">
        <div>
          <strong>Neugründung</strong>
          <p>
            Setzt den aktuellen Fortschritt zurück und erhält dauerhaft{' '}
            {formatNumber(pointsAvailable * 5, 1)} % Bonus.
          </p>
        </div>
        <button
          type="button"
          className="buy-button"
          disabled={!canPrestige(state)}
          onClick={onPrestige}
        >
          <span>Neugründen</span>
          <strong>{pointsAvailable} Punkte</strong>
        </button>
      </div>
    </CollapsiblePanel>
  );
}
