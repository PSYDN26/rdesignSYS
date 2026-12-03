import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Lock,
  FileText,
  CircleDot
} from 'lucide-react';

const VARIANT_CONFIG = {
  success: { icon: CheckCircle2, cls: 'ui-status--success' },
  approved: { icon: CheckCircle2, cls: 'ui-status--success' },
  paid: { icon: CheckCircle2, cls: 'ui-status--success' },
  cleared: { icon: CheckCircle2, cls: 'ui-status--success' },
  published: { icon: CheckCircle2, cls: 'ui-status--success' },
  warning: { icon: Clock, cls: 'ui-status--warning' },
  pending: { icon: Clock, cls: 'ui-status--warning' },
  danger: { icon: XCircle, cls: 'ui-status--danger' },
  rejected: { icon: XCircle, cls: 'ui-status--danger' },
  unpaid: { icon: AlertTriangle, cls: 'ui-status--danger' },
  blocked: { icon: Lock, cls: 'ui-status--danger' },
  info: { icon: CircleDot, cls: 'ui-status--info' },
  draft: { icon: FileText, cls: 'ui-status--neutral' },
  neutral: { icon: CircleDot, cls: 'ui-status--neutral' },
};

/**
 * StatusBadge (Section 23 & 27)
 * Compact single-line semantic status badge using icon + label (never color alone).
 */
export default function StatusBadge({ status = 'neutral', label, title }) {
  const key = String(status).toLowerCase();
  const cfg = VARIANT_CONFIG[key] || VARIANT_CONFIG.neutral;
  const text = label || status;

  return (
    <span className={`ui-status-badge ${cfg.cls}`} title={title || text}>
      {React.createElement(cfg.icon, { size: 12, strokeWidth: 2.3, 'aria-hidden': true })}
      <span>{text}</span>
    </span>
  );
}
