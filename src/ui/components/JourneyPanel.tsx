import { STAGES } from '../../game/content';
import {
  customersUnlockedAt,
  getStage,
  goodsUnlockedAt,
  processorsUnlockedAt,
  staffUnlockedAt,
} from '../../game/engine';
import { formatDuration, formatMoney, formatNumber } from '../../game/format';
import type { GameState } from '../../game/types';

interface JourneyPanelProps {
  state: GameState;
}

export function JourneyPanel({ state }: JourneyPanelProps) {
  const currentStage = getStage(state);

  return (
    <>
      <section className="panel" aria-labelledby="journey-heading">
        <div className="panel__header">
          <div>
            <h2 id="journey-heading" className="panel__title">
              🗺️ Dein Weg
            </h2>
            <p className="panel__subtitle">
              Steigender Gesamtumsatz bringt dich Stufe für Stufe weiter.
            </p>
          </div>
        </div>

        <ol className="stage-list">
          {STAGES.map((stage) => {
            const reached = state.totalEarned >= stage.threshold;
            const current = stage.level === currentStage.level;
            const goods = goodsUnlockedAt(stage.level);
            const processors = processorsUnlockedAt(stage.level);
            const customers = customersUnlockedAt(stage.level);
            const staff = staffUnlockedAt(stage.level);
            const unlockParts = [
              ...goods.map((good) => `${good.icon} ${good.name}`),
              ...processors.map((processor) => `${processor.icon} ${processor.name}`),
              ...customers.map((customer) => `${customer.icon} ${customer.name}`),
              ...(staff.length > 0 ? ['👥 Team'] : []),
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
      </section>

      <section className="panel" aria-labelledby="stats-heading">
        <div className="panel__header">
          <div>
            <h2 id="stats-heading" className="panel__title">
              📊 Zahlen &amp; Fakten
            </h2>
          </div>
        </div>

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
      </section>
    </>
  );
}
