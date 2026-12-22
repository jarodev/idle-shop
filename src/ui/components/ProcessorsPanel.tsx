import { GOOD_BY_ID, PROCESSORS, STAGES } from '../../game/content';
import {
  isProcessorUnlocked,
  processorActualOutput,
  processorCost,
  processorInputRate,
  processorOutputRate,
} from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type { GameState, ProcessorId } from '../../game/types';

interface ProcessorsPanelProps {
  state: GameState;
  onBuy: (processorId: ProcessorId) => void;
}

export function ProcessorsPanel({ state, onBuy }: ProcessorsPanelProps) {
  return (
    <section className="panel" aria-labelledby="processors-heading">
      <div className="panel__header">
        <div>
          <h2 id="processors-heading" className="panel__title">
            🏭 Veredelung
          </h2>
          <p className="panel__subtitle">
            Betriebe wandeln Rohware aus dem Lager in edlere Produkte um – zuerst wird
            verarbeitet, der Rest wird im Laden verkauft.
          </p>
        </div>
      </div>

      <div className="card-grid">
        {PROCESSORS.map((processor) => {
          const level = state.processors[processor.id] ?? 0;
          const cost = processorCost(state, processor.id);
          const unlocked = isProcessorUnlocked(state, processor.id);
          const affordable = unlocked && state.money >= cost;
          const outputRate = processorOutputRate(state, processor.id);
          const actualOutput = processorActualOutput(state, processor.id);
          const inputRate = processorInputRate(state, processor.id);
          const inputGood = GOOD_BY_ID[processor.inputGoodId];
          const outputGood = GOOD_BY_ID[processor.outputGoodId];
          const requiredStage = STAGES.find((stage) => stage.level === processor.unlockLevel);

          const cardClassName = unlocked
            ? `card ${affordable ? 'card--affordable' : ''}`
            : 'card card--locked';

          return (
            <article key={processor.id} className={cardClassName}>
              <div className="card__head">
                <span
                  className={unlocked ? 'card__icon' : 'card__icon card__icon--locked'}
                  aria-hidden="true"
                >
                  {processor.icon}
                </span>
                <div>
                  <div className="card__heading">
                    <h3 className="card__title">{processor.name}</h3>
                    <span className={unlocked ? 'badge' : 'badge badge--muted'}>
                      {unlocked ? `Stufe ${level}` : 'Gesperrt'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="card__text">{processor.description}</p>

              <dl className="card__facts">
                <div>
                  <dt>Rezept</dt>
                  <dd>
                    {formatNumber(processor.inputPerOutput)} {inputGood.icon} → 1{' '}
                    {outputGood.icon}
                  </dd>
                </div>
                <div>
                  <dt>Je Stufe</dt>
                  <dd>
                    +{formatNumber(processor.baseOutputRate)} {outputGood.name}/s
                  </dd>
                </div>
                <div>
                  <dt>Bedarf</dt>
                  <dd>
                    {formatNumber(inputRate)} {inputGood.name}/s
                  </dd>
                </div>
                <div>
                  <dt>Aktuell</dt>
                  <dd>
                    {formatNumber(actualOutput)} {outputGood.name}/s
                    {unlocked && outputRate > 0 && actualOutput < outputRate - 1e-9
                      ? ' (zu wenig Rohware)'
                      : ''}
                  </dd>
                </div>
              </dl>

              {unlocked ? (
                <button
                  type="button"
                  className="buy-button"
                  disabled={!affordable}
                  onClick={() => onBuy(processor.id)}
                >
                  <span>{level === 0 ? 'Bauen' : 'Ausbauen'}</span>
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
