import { useEffect } from 'react';
import { GOODS, OFFLINE_CAP_SECONDS } from '../../game/content';
import type { OfflineResult } from '../../game/engine';
import { formatDuration, formatMoney, formatNumber } from '../../game/format';

interface OfflineModalProps {
  report: OfflineResult;
  onClose: () => void;
}

export function OfflineModal({ report, onClose }: OfflineModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const { summary } = report;
  const activeGoods = GOODS.filter(
    (good) =>
      (summary.goodsProduced[good.id] ?? 0) > 0 || (summary.goodsSold[good.id] ?? 0) > 0,
  );
  const stolenGoods = GOODS.filter(
    (good) => (summary.stolenGoods[good.id] ?? 0) > 0,
  );
  const stolenGoodsTotal = stolenGoods.reduce(
    (total, good) => total + (summary.stolenGoods[good.id] ?? 0),
    0,
  );

  return (
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offline-title"
      >
        <div className="modal__icon" aria-hidden="true">
          🌅
        </div>
        <h2 id="offline-title">Willkommen zurück!</h2>
        <p>
          Dein Hofladen war {formatDuration(report.elapsedSeconds)} ohne dich im Einsatz.
        </p>

        {report.capped && (
          <p className="modal__note">
            Angerechnet werden höchstens {formatDuration(OFFLINE_CAP_SECONDS)} – davon{' '}
            {formatDuration(report.appliedSeconds)}.
          </p>
        )}

        <div className="offline-summary">
          <div className="offline-summary__highlight">
            <span>In deiner Abwesenheit verdient</span>
            <strong>+{formatMoney(summary.moneyEarned)}</strong>
          </div>

          {summary.wagesPaid > 0 && (
            <p className="offline-summary__detail">
              Umsatz {formatMoney(summary.moneyEarned + summary.wagesPaid)} · Löhne −
              {formatMoney(summary.wagesPaid)}
            </p>
          )}

          {activeGoods.length > 0 && (
            <ul className="offline-goods">
              {activeGoods.map((good) => (
                <li key={good.id}>
                  <span>
                    {good.icon} {good.name}
                  </span>
                  <span>
                    +{formatNumber(summary.goodsProduced[good.id] ?? 0)} erzeugt ·{' '}
                    {formatNumber(summary.goodsSold[good.id] ?? 0)} verkauft
                  </span>
                </li>
              ))}
            </ul>
          )}

          {summary.thefts > 0 && (
            <div className="offline-thefts">
              <p className="offline-summary__detail">
                Ladendiebe: {summary.thefts}{' '}
                {summary.thefts === 1 ? 'Diebstahl' : 'Diebstähle'} ·{' '}
                {formatMoney(summary.stolenMoney)} aus der Kasse gestohlen
                {stolenGoodsTotal > 0
                  ? ` · ${formatNumber(stolenGoodsTotal)} Ware aus dem Lager entwendet`
                  : ''}
              </p>
              {stolenGoods.length > 0 && (
                <ul className="offline-goods">
                  {stolenGoods.map((good) => (
                    <li key={good.id}>
                      <span>
                        {good.icon} {good.name}
                      </span>
                      <span>
                        -{formatNumber(summary.stolenGoods[good.id] ?? 0)} gestohlen
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button type="button" className="button button--primary" onClick={onClose} autoFocus>
          Weiter geht&apos;s
        </button>
      </div>
    </div>
  );
}
