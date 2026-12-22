import { GOOD_BY_ID, PRODUCERS, STAGES } from '../../game/content';
import { isProducerUnlocked, producerCost, producerOutput } from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type { GameState, ProducerId } from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface ProducersPanelProps {
  state: GameState;
  onBuy: (producerId: ProducerId) => void;
  onTogglePause: (producerId: ProducerId) => void;
}

export function ProducersPanel({ state, onBuy, onTogglePause }: ProducersPanelProps) {
  const activeLevels = PRODUCERS.reduce(
    (total, producer) => total + (state.producers[producer.id] ?? 0),
    0,
  );
  const unlockedCount = PRODUCERS.filter((producer) =>
    isProducerUnlocked(state, producer.id),
  ).length;
  const activeOutput = PRODUCERS.reduce(
    (total, producer) => total + producerOutput(state, producer.id),
    0,
  );
  return (
    <CollapsiblePanel
      id="producers-heading"
      title="🌱 Erzeuger"
      subtitle="Neue Erzeuger schaltest du über Ausbaustufen frei."
      summary={
        <>
          <PanelSummaryItem label="Ausgebaute Stufen" value={`${activeLevels}`} />
          <PanelSummaryItem label="Freigeschaltet" value={`${unlockedCount} von ${PRODUCERS.length}`} />
          <PanelSummaryItem label="Aktive Produktion" value={`${formatNumber(activeOutput)}/s`} />
        </>
      }
    >

      <div className="card-grid">
        {PRODUCERS.map((producer) => {
          const level = state.producers[producer.id] ?? 0;
          const cost = producerCost(state, producer.id);
          const unlocked = isProducerUnlocked(state, producer.id);
          const affordable = unlocked && state.money >= cost;
          const output = producerOutput(state, producer.id);
          const good = GOOD_BY_ID[producer.goodId];
          const requiredStage = STAGES.find((stage) => stage.level === good.unlockLevel);

          const cardClassName = unlocked
            ? `card card--unlocked ${affordable ? 'card--affordable' : ''}`
            : 'card card--locked';

          return (
            <article key={producer.id} className={cardClassName}>
              <div className="card__head">
                <span
                  className={unlocked ? 'card__icon' : 'card__icon card__icon--locked'}
                  aria-hidden="true"
                >
                  {producer.icon}
                </span>
                <div>
                  <div className="card__heading">
                    <h3 className="card__title">{producer.name}</h3>
                    <span className={unlocked ? 'badge' : 'badge badge--muted'}>
                      {unlocked ? `Stufe ${level}` : 'Gesperrt'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="card__text">{producer.description}</p>

              {unlocked && level > 0 && (
                <button
                  type="button"
                  className="pause-button"
                  aria-pressed={state.pausedProducers[producer.id]}
                  onClick={() => onTogglePause(producer.id)}
                >
                  {state.pausedProducers[producer.id] ? '▶ Produktion starten' : '⏸ Produktion pausieren'}
                </button>
              )}

              <dl className="card__facts">
                <div>
                  <dt>Je Stufe</dt>
                  <dd>
                    +{formatNumber(producer.baseRate)} {good.name}/s
                  </dd>
                </div>
                <div>
                  <dt>Aktuell</dt>
                  <dd>
                    {formatNumber(output)} {good.name}/s
                  </dd>
                </div>
              </dl>

              {unlocked ? (
                <button
                  type="button"
                  className="buy-button"
                  disabled={!affordable}
                  onClick={() => onBuy(producer.id)}
                >
                  <span>{level === 0 ? 'Kaufen' : 'Ausbauen'}</span>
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
                  {requiredStage && (
                    <span className="buy-button__hint">
                      Noch {formatMoney(requiredStage.threshold - state.totalEarned)} Umsatz
                    </span>
                  )}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </CollapsiblePanel>
  );
}
