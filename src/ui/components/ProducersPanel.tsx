import { GOOD_BY_ID, PRODUCERS, STAGES } from '../../game/content';
import { isProducerUnlocked, producerCost, producerOutput } from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type { GameState, ProducerId } from '../../game/types';

interface ProducersPanelProps {
  state: GameState;
  onBuy: (producerId: ProducerId) => void;
}

export function ProducersPanel({ state, onBuy }: ProducersPanelProps) {
  return (
    <section className="panel" aria-labelledby="producers-heading">
      <div className="panel__header">
        <div>
          <h2 id="producers-heading" className="panel__title">
            🌱 Erzeuger
          </h2>
          <p className="panel__subtitle">
            Neue Erzeuger schaltest du über Ausbaustufen frei. Die Kosten steigen mit jedem
            Ausbau.
          </p>
        </div>
      </div>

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
            ? `card ${affordable ? 'card--affordable' : ''}`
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
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
