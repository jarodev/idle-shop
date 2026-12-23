import { BRANCHES, CONTRACTS, RESEARCH } from '../../game/content';
import {
  branchCost,
  branchIncomeRate,
  canBuyBranch,
  canBuyResearch,
  canDeliverContract,
  canPrestige,
  contractAmount,
  contractReward,
  getActiveMarketEvent,
  getStage,
  prestigeMultiplier,
  prestigePointsAvailable,
  researchCost,
} from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type {
  BranchId,
  ContractId,
  GameState,
  ResearchId,
} from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface ConsolidationPanelProps {
  state: GameState;
  onBuyBranch: (branchId: BranchId) => void;
  onDeliverContract: (contractId: ContractId) => void;
  onBuyResearch: (researchId: ResearchId) => void;
  onPrestige: () => void;
}

export function ConsolidationPanel({
  state,
  onBuyBranch,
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
      subtitle="Filialen, Verträge und Forschung erweitern deinen Handelskonzern."
      summary={
        <>
          <PanelSummaryItem
            label="Filialumsatz-Potenzial"
            value={`${formatMoney(branchIncomeRate(state))}/s`}
          />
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
        Filialumsatz-Potenzial: <strong>{formatMoney(branchIncomeRate(state))}/s</strong>
        {' · '}Neugründungsbonus:{' '}
        <strong>{formatNumber((prestigeMultiplier(state) - 1) * 100, 1)} %</strong>
      </p>
      <p className="consolidation-summary">
        Filialen verkaufen direkt aus dem zentralen Lager und teilen sich den Vorrat mit dem Laden.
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
