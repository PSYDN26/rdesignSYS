import React from 'react';
import { Search, X, AlertCircle, Inbox } from 'lucide-react';

/**
 * PageHeader (Sections 06, 08, 26)
 * Compact 1-title + optional 1-subline page header with right-aligned action slot.
 */
export function PageHeader({ title, subtitle, actions, className = '' }) {
  return (
    <div className={`ui-page-header ${className}`.trim()}>
      <div className="ui-page-header-text">
        <h1 className="ui-page-title">{title}</h1>
        {subtitle && <p className="ui-page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="ui-page-header-actions">{actions}</div>}
    </div>
  );
}

/**
 * SectionHeader (Sections 05, 06, 26)
 */
export function SectionHeader({ title, meta, actions, className = '' }) {
  return (
    <div className={`ui-section-header ${className}`.trim()}>
      <div className="ui-section-header-left">
        <h2 className="ui-section-title">{title}</h2>
        {meta && <span className="ui-section-meta">{meta}</span>}
      </div>
      {actions && <div className="ui-section-actions">{actions}</div>}
    </div>
  );
}

/**
 * CompactCard (Section 15)
 */
export function CompactCard({ title, meta, actions, compact = false, children, className = '' }) {
  return (
    <section className={`ui-card ${compact ? 'ui-card--compact' : ''} ${className}`.trim()}>
      {(title || actions) && (
        <header className="ui-card-header">
          <div className="ui-card-header-left">
            {title && <h3 className="ui-card-title">{title}</h3>}
            {meta && <span className="ui-card-meta">{meta}</span>}
          </div>
          {actions && <div className="ui-card-actions">{actions}</div>}
        </header>
      )}
      <div className="ui-card-body">{children}</div>
    </section>
  );
}

/**
 * MetricCard (Section 16)
 * Compact metric display: label, tabular value, optional concise status/supporting note.
 */
export function MetricCard({ label, value, tone = 'default', meta }) {
  return (
    <div className={`ui-metric-card ui-metric--${tone}`}>
      <span className="ui-metric-label">{label}</span>
      <strong className="ui-metric-value">{value}</strong>
      {meta && <span className="ui-metric-meta">{meta}</span>}
    </div>
  );
}

/**
 * SearchInput (Section 14 & 17)
 */
export function SearchInput({ value, onChange, placeholder = 'Search...', ariaLabel = 'Search' }) {
  return (
    <div className="ui-search-input-wrap">
      <Search size={15} strokeWidth={2} className="ui-search-icon" aria-hidden="true" />
      <input
        type="text"
        className="ui-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="ui-search-clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={13} strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}

/**
 * TableToolbar (Section 14)
 */
export function TableToolbar({ left, right, className = '' }) {
  return (
    <div className={`ui-table-toolbar ${className}`.trim()}>
      <div className="ui-table-toolbar-left">{left}</div>
      {right && <div className="ui-table-toolbar-right">{right}</div>}
    </div>
  );
}

/**
 * EmptyState & ErrorState (Section 26)
 */
export function EmptyState({ title = 'No records found', description, action }) {
  return (
    <div className="ui-empty-state">
      <Inbox size={24} strokeWidth={1.8} aria-hidden="true" />
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load records', message, action }) {
  return (
    <div className="ui-error-state" role="alert">
      <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
      {action}
    </div>
  );
}

/**
 * ConfirmationDialog (Section 26)
 */
export function ConfirmationDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button type="button" className="icon-action-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <p className="ui-confirm-msg">{message}</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="ui-btn ui-btn--secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`ui-btn ${destructive ? 'ui-btn--destructive' : 'ui-btn--primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
