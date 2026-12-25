import {
  MAX_COST_DISCOUNT,
  MAX_THEFT_PROTECTION,
  MAX_WAGE_SHARE,
  STAFF,
  STAGES,
} from '../../game/content';
import {
  isStaffUnlocked,
  isTheftUnlocked,
  staffCost,
  theftProtection,
  wageShare,
} from '../../game/engine';
import { formatBonusPercent, formatMoney, formatPercent } from '../../game/format';
import type { GameState, StaffDefinition, StaffId } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface TeamPanelProps {
  state: GameState;
  onBuy: (staffId: StaffId) => void;
}

function perLevelText(staff: StaffDefinition): string {
  switch (staff.effect) {
    case 'demandMultiplier':
      return `${formatBonusPercent(staff.effectPerLevel)} Nachfrage`;
    case 'productionMultiplier':
      return `${formatBonusPercent(staff.effectPerLevel)} Produktion`;
    case 'costDiscount':
      return `${formatBonusPercent(-staff.effectPerLevel)} Anschaffungskosten`;
    case 'theftProtection':
      return `${formatBonusPercent(staff.effectPerLevel)} Diebstahlschutz`;
  }
}

function currentBonusText(state: GameState, staff: StaffDefinition): string {
  const level = state.staff[staff.id] ?? 0;
  if (level <= 0) return 'Noch niemand eingestellt';
  const total = level * staff.effectPerLevel;

  switch (staff.effect) {
    case 'demandMultiplier':
      return `${formatBonusPercent(total)} Nachfrage`;
    case 'productionMultiplier':
      return `${formatBonusPercent(total)} Produktion`;
    case 'costDiscount':
      return `${formatBonusPercent(-Math.min(total, MAX_COST_DISCOUNT))} Anschaffungskosten`;
    case 'theftProtection':
      return `${formatBonusPercent(Math.min(total, MAX_THEFT_PROTECTION))} Diebstahlschutz`;
  }
}

export function TeamPanel({ state, onBuy }: TeamPanelProps) {
  const totalWage = wageShare(state);
  const anyUnlocked = STAFF.some((staff) => isStaffUnlocked(state, staff.id));
  const employeeCount = STAFF.reduce(
    (total, staff) => total + (state.staff[staff.id] ?? 0),
    0,
  );

  return (
    <CollapsiblePanel
      id="team-heading"
      title="👥 Team"
      subtitle="Mitarbeiter bringen dauerhafte Boni und erhalten einen Umsatzanteil."
      summary={
        <>
          <PanelSummaryItem label="Eingestellte Mitarbeiter" value={`${employeeCount}`} />
          <PanelSummaryItem label="Aktuelle Lohnquote" value={formatPercent(totalWage)} />
          <PanelSummaryItem
            label="Lohnlimit"
            value={totalWage >= MAX_WAGE_SHARE ? 'Erreicht' : 'Noch nicht erreicht'}
          />
          {isTheftUnlocked(state) && (
            <PanelSummaryItem
              label="Diebstahlschutz"
              value={formatPercent(theftProtection(state))}
            />
          )}
        </>
      }
    >

      {anyUnlocked && (
        <p className="staff-summary">
          Aktuelle Lohnquote: <strong>{formatPercent(totalWage)}</strong> des Umsatzes
          {totalWage >= MAX_WAGE_SHARE ? ' (gedeckelt)' : ''}
          {isTheftUnlocked(state) && (
            <>
              {' · '}Diebstahlschutz: <strong>{formatPercent(theftProtection(state))}</strong>
            </>
          )}
        </p>
      )}

      <div className="card-grid">
        {STAFF.map((staff) => {
          const level = state.staff[staff.id] ?? 0;
          const cost = staffCost(state, staff.id);
          const unlocked = isStaffUnlocked(state, staff.id);
          const affordable = unlocked && state.money >= cost;
          const requiredStage = STAGES.find((stage) => stage.level === staff.unlockLevel);

          const cardClassName = unlocked
            ? `card ${affordable ? 'card--affordable' : ''}`
            : 'card card--locked';

          return (
            <article key={staff.id} className={cardClassName}>
              <div className="card__head">
                <span
                  className={unlocked ? 'card__icon' : 'card__icon card__icon--locked'}
                  aria-hidden="true"
                >
                  {staff.icon}
                </span>
                <div>
                  <div className="card__heading">
                    <h3 className="card__title">{staff.name}</h3>
                    <span className={unlocked ? 'badge' : 'badge badge--muted'}>
                      {unlocked ? `Stufe ${level}` : 'Gesperrt'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="card__text">{staff.description}</p>

              <dl className="card__facts">
                <div>
                  <dt>Je Stufe</dt>
                  <dd>{perLevelText(staff)}</dd>
                </div>
                <div>
                  <dt>Lohn je Stufe</dt>
                  <dd>{formatPercent(staff.wageSharePerLevel)} vom Umsatz</dd>
                </div>
                <div>
                  <dt>Aktuell</dt>
                  <dd>{currentBonusText(state, staff)}</dd>
                </div>
              </dl>

              {unlocked ? (
                <button
                  type="button"
                  className="buy-button"
                  disabled={!affordable}
                  onClick={() => onBuy(staff.id)}
                >
                  <span>{level === 0 ? 'Einstellen' : 'Weiter einstellen'}</span>
                  <strong>{formatMoney(cost)}</strong>
                </button>
              ) : (
                <button
                  type="button"
                  className="buy-button buy-button--locked"
                  disabled
                  title={
                    requiredStage
                      ? `Ab ${requiredStage.name} (${formatMoney(requiredStage.threshold)} Gesamtumsatz)`
                      : undefined
                  }
                >
                  <span>
                    🔒 Ab {requiredStage ? `${requiredStage.icon} ${requiredStage.name}` : 'später'}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </CollapsiblePanel>
  );
}
