import { useEffect } from 'react';
import { GOOD_BY_ID } from '../../game/content';
import { formatMoney, formatNumber } from '../../game/format';
import type { TheftEvent } from '../../game/types';

export const THEFT_TOAST_DURATION_MS = 6_500;

interface TheftToastProps {
  event: TheftEvent;
  onClose: () => void;
}

export function TheftToast({ event, onClose }: TheftToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, THEFT_TOAST_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [event.at, onClose]);

  const good = event.goodId ? GOOD_BY_ID[event.goodId] : null;

  return (
    <div className="toast toast--theft" role="alert" aria-live="assertive">
      <div className="toast__body">
        <span className="toast__eyebrow">Ladendiebe aktiv</span>
        <strong className="toast__title">
          {event.kind === 'stock' ? '🚨 Lagerdiebstahl' : '💸 Kassendiebstahl'}
        </strong>
        <span className="toast__text">
          {event.kind === 'stock' && good
            ? `${formatNumber(event.quantity)} ${good.name} aus dem Lager gestohlen.`
            : `${formatMoney(event.money)} aus der Kasse gestohlen.`}
        </span>
        <span className="toast__unlocks">
          Sicherheitsdienst und Alarmanlage senken Risiko und Schaden.
        </span>
      </div>
      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Diebstahlmeldung schließen"
      >
        ×
      </button>
    </div>
  );
}
