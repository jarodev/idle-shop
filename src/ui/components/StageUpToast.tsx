import { useEffect } from 'react';
import {
  customersUnlockedAt,
  goodsUnlockedAt,
  processorsUnlockedAt,
  staffUnlockedAt,
} from '../../game/engine';
import type { StageDefinition } from '../../game/types';

export const STAGE_TOAST_DURATION_MS = 8_000;

interface StageUpToastProps {
  stage: StageDefinition;
  onClose: () => void;
}

export function StageUpToast({ stage, onClose }: StageUpToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, STAGE_TOAST_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [stage.level, onClose]);

  const goods = goodsUnlockedAt(stage.level);
  const processors = processorsUnlockedAt(stage.level);
  const customers = customersUnlockedAt(stage.level);
  const staff = staffUnlockedAt(stage.level);

  return (
    <div className="toast" role="status" aria-live="polite">
      <div className="toast__body">
        <span className="toast__eyebrow">🎉 Neue Ausbaustufe</span>
        <strong className="toast__title">
          {stage.icon} {stage.name}
        </strong>
        <span className="toast__text">{stage.description}</span>
        {goods.length > 0 && (
          <span className="toast__unlocks">
            Neu im Sortiment: {goods.map((good) => `${good.icon} ${good.name}`).join(' · ')}
          </span>
        )}
        {processors.length > 0 && (
          <span className="toast__unlocks">
            Neue Betriebe: {processors.map((processor) => `${processor.icon} ${processor.name}`).join(' · ')}
          </span>
        )}
        {customers.length > 0 && (
          <span className="toast__unlocks">
            Neue Kunden: {customers.map((customer) => `${customer.icon} ${customer.name}`).join(' · ')}
          </span>
        )}
        {staff.length > 0 && (
          <span className="toast__unlocks">
            Neu im Team: {staff.map((employee) => `${employee.icon} ${employee.name}`).join(' · ')}
          </span>
        )}
      </div>
      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Meldung schließen"
      >
        ×
      </button>
    </div>
  );
}
