import { useState, type ReactNode } from 'react';

interface CollapsiblePanelProps {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  summary: ReactNode;
  headerExtra?: ReactNode;
  collapsedAction?: ReactNode;
  children: ReactNode;
}

export function CollapsiblePanel({
  id,
  title,
  subtitle,
  summary,
  headerExtra,
  collapsedAction,
  children,
}: CollapsiblePanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section className={`panel ${collapsed ? 'panel--collapsed' : ''}`} aria-labelledby={id}>
      <div className="panel__header">
        <div className="panel__heading">
          <h2 id={id} className="panel__title">
            {title}
          </h2>
          {!collapsed && subtitle && <p className="panel__subtitle">{subtitle}</p>}
        </div>
        <div className="panel__header-actions">
          {!collapsed && headerExtra}
          <button
            type="button"
            className="panel__toggle"
            aria-expanded={!collapsed}
            aria-controls={`${id}-content`}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? 'Einblenden' : 'Einklappen'}
          </button>
        </div>
      </div>

      {collapsed ? (
        <div className="panel__summary">
          <div className="panel__summary-items">{summary}</div>
          {collapsedAction && <div className="panel__summary-action">{collapsedAction}</div>}
        </div>
      ) : (
        <div id={`${id}-content`}>{children}</div>
      )}
    </section>
  );
}

export function PanelSummaryItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="panel__summary-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
