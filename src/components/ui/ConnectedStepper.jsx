import React from 'react';
import { Check, AlertCircle, Lock } from 'lucide-react';

/**
 * ConnectedStepper (Sections 18, 19, 20)
 * Reusable connected-circle stepper for sequential multistep processes (3, 5, 10+ steps).
 * - Accepts structured step definitions from workflow state (never hardcoded count)
 * - Supports states: completed, current, pending, error, blocked, optional
 * - Connects adjacent circles on a shared centerline with horizontal lines
 * - Responsive compact mobile bar + scrollable fallback for long workflows
 */
export default function ConnectedStepper({
  steps = [],
  onStepClick = null,
  readOnly = false,
  ariaLabel = 'Workflow progress',
  className = '',
}) {
  if (!Array.isArray(steps) || steps.length === 0) return null;

  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.status === 'current')
  );
  const currentStep = steps[currentIdx] || steps[0];
  const completedCount = steps.filter((s) => s.status === 'completed').length;

  return (
    <div className={`ui-stepper ${className}`.trim()} role="navigation" aria-label={ariaLabel}>
      {/* Compact Mobile Summary Header (visible on narrow viewports) */}
      <div className="ui-stepper-mobile-summary">
        <span className="ui-stepper-mobile-count">
          Step {currentIdx + 1} of {steps.length}
        </span>
        <span className="ui-stepper-mobile-label">{currentStep?.label}</span>
        <span className="ui-stepper-mobile-done">{completedCount}/{steps.length} done</span>
      </div>

      {/* Connected-Circle Horizontal Track */}
      <ol className="ui-stepper-track">
        {steps.map((step, index) => {
          const status = step.status || 'pending';
          const isLast = index === steps.length - 1;
          const isCompleted = status === 'completed';
          const isCurrent = status === 'current';
          const isError = status === 'error';
          const isBlocked = status === 'blocked';
          const isOptional = Boolean(step.optional) || status === 'optional';
          const isClickable =
            !readOnly &&
            typeof onStepClick === 'function' &&
            !isBlocked &&
            step.clickable !== false;

          const connectorCompleted = isCompleted;
          const tooltipText =
            step.note ||
            (isBlocked
              ? `${step.label} — Complete previous required step first`
              : isError
              ? `${step.label} — Needs attention`
              : step.label);

          return (
            <li
              key={step.id ?? index}
              className={`ui-stepper-step is-${status} ${isLast ? 'is-last' : ''}`}
            >
              <div className="ui-stepper-node-row">
                <button
                  type="button"
                  className={`ui-stepper-circle is-${status}`}
                  disabled={!isClickable}
                  onClick={() => isClickable && onStepClick(step, index)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`${index + 1}. ${step.label} (${status})`}
                  title={tooltipText}
                >
                  {isCompleted ? (
                    <Check size={14} strokeWidth={2.8} aria-hidden="true" />
                  ) : isError ? (
                    <AlertCircle size={14} strokeWidth={2.4} aria-hidden="true" />
                  ) : isBlocked ? (
                    <Lock size={12} strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <span className="ui-stepper-num">{step.number ?? index + 1}</span>
                  )}
                </button>

                {!isLast && (
                  <span
                    className={`ui-stepper-connector ${connectorCompleted ? 'is-completed' : ''}`}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="ui-stepper-label-wrap">
                <span className={`ui-stepper-label is-${status}`} title={tooltipText}>
                  {step.label}
                </span>
                {isOptional && <span className="ui-stepper-optional">Optional</span>}
                {(isError || isBlocked) && step.note && (
                  <span className={`ui-stepper-note is-${status}`}>{step.note}</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
