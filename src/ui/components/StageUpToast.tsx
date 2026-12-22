import { useEffect } from 'react';
import {
  branchesUnlockedAt,
  contractsUnlockedAt,
  customersUnlockedAt,
  goodsUnlockedAt,
  ordersUnlockedAt,
  processorsUnlockedAt,
  researchUnlockedAt,
  routesUnlockedAt,
  staffUnlockedAt,
  suppliersUnlockedAt,
  shopManagementUnlockedAt,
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
  const suppliers = suppliersUnlockedAt(stage.level);
  const management = shopManagementUnlockedAt(stage.level);
  const orders = ordersUnlockedAt(stage.level);
  const branches = branchesUnlockedAt(stage.level);
  const routes = routesUnlockedAt(stage.level);
  const contracts = contractsUnlockedAt(stage.level);
  const research = researchUnlockedAt(stage.level);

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
        {suppliers.length > 0 && (
          <span className="toast__unlocks">
            Neue Zulieferer:{' '}
            {suppliers.map((supplier) => `${supplier.icon} ${supplier.name}`).join(' · ')}
          </span>
        )}
        {management.length > 0 && (
          <span className="toast__unlocks">
            Ladenmanagement:{' '}
            {management.map((entry) => `${entry.icon} ${entry.name}`).join(' · ')}
          </span>
        )}
        {orders.length > 0 && (
          <span className="toast__unlocks">
            Neue Aufträge:{' '}
            {orders.map((order) => `${order.icon} ${order.name}`).join(' · ')}
          </span>
        )}
        {branches.length > 0 && (
          <span className="toast__unlocks">
            Neue Filialen: {branches.map((branch) => `${branch.icon} ${branch.name}`).join(' · ')}
          </span>
        )}
        {routes.length > 0 && (
          <span className="toast__unlocks">
            Neue Handelsrouten:{' '}
            {routes.map((route) => `${route.icon} ${route.name}`).join(' · ')}
          </span>
        )}
        {contracts.length > 0 && (
          <span className="toast__unlocks">
            Neue Verträge:{' '}
            {contracts.map((contract) => `${contract.icon} ${contract.name}`).join(' · ')}
          </span>
        )}
        {research.length > 0 && (
          <span className="toast__unlocks">
            Neue Forschung:{' '}
            {research.map((entry) => `${entry.icon} ${entry.name}`).join(' · ')}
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
