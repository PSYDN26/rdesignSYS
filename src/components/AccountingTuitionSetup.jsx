import React, { useState, useEffect, useMemo } from 'react';
import {
  getTuitionRates,
  subscribeTuitionRates,
} from '../data/examMockData';
import {
  CHARGE_CATEGORIES,
  CHARGE_APPLICABILITY_OPTIONS,
  getChargeCatalog,
  getDynamicOtherCharges,
  getChargeItemReferenceCount,
  createChargeCatalogItem,
  toggleChargeCatalogItemStatus,
  deleteChargeCatalogItem,
  computeDynamicAssessmentBreakdown,
  saveDynamicTuitionConfiguration,
  subscribeChargeCatalog,
} from '../services/cr001DomainService';
import {
  Check,
  Calculator,
  ShieldCheck,
  Receipt,
  Plus,
  Trash2,
  BookOpen,
  Power,
  AlertCircle,
  Tag,
} from 'lucide-react';
import StatusBadge from './ui/StatusBadge';
import './AccountingTuitionSetup.css';
import './CR001CR002Workspaces.css';

function formatPHP(val) {
  return `₱${Number(val || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AccountingTuitionSetup({
  currentRole = 'accounting_officer',
  onNavigateToTargetedCharges,
}) {
  const [ratesList, setRatesList] = useState(() => getTuitionRates());
  const [catalog, setCatalog] = useState(() => getChargeCatalog());
  const [selectedProgramId, setSelectedProgramId] = useState(
    () => getTuitionRates()[0]?.id || 'tr-bsmt-2024'
  );
  const [showCatalogPanel, setShowCatalogPanel] = useState(false);

  // New Charge Catalog item form
  const [newCatalogItem, setNewCatalogItem] = useState({
    code: '',
    name: '',
    description: '',
    category: 'Miscellaneous',
    defaultBasis: 'flat',
    defaultAmount: 500,
  });

  const [toastMessage, setToastMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const unsubRates = subscribeTuitionRates((updated) => setRatesList(updated));
    const unsubCat = subscribeChargeCatalog((state) => setCatalog(state.catalog));
    return () => {
      unsubRates();
      unsubCat();
    };
  }, []);

  const activeRate = useMemo(
    () => ratesList.find((r) => r.id === selectedProgramId) || ratesList[0] || {},
    [ratesList, selectedProgramId]
  );

  // Core tuition rate fields (no hardcoded fixed other-charge fields!)
  const [formState, setFormState] = useState(() => ({
    id: activeRate.id || 'tr-bsmt-2024',
    program: activeRate.program || 'BS Marine Transportation (BSMT)',
    academicYear: activeRate.academicYear || 'AY 2024–2025',
    tuitionPerUnit: activeRate.tuitionPerUnit ?? 650.0,
    labFeePerUnit: activeRate.labFeePerUnit ?? 1200.0,
    installmentCharge: activeRate.installmentCharge ?? 500.0,
    downpaymentMinimumPercent: activeRate.downpaymentMinimumPercent ?? 30,
    prelimPercent: activeRate.prelimPercent ?? 25,
    midtermPercent: activeRate.midtermPercent ?? 25,
    finalPercent: activeRate.finalPercent ?? 20,
  }));

  // Dynamic repeatable other charges rows
  const [otherChargeRows, setOtherChargeRows] = useState(() =>
    getDynamicOtherCharges(activeRate.id || 'tr-bsmt-2024')
  );

  const activeCatalogItems = useMemo(
    () => catalog.filter((c) => c.status === 'active'),
    [catalog]
  );

  const handleSelectProgram = (rateId) => {
    setSelectedProgramId(rateId);
    setErrorMessage(null);
    const target = ratesList.find((r) => r.id === rateId);
    if (target) {
      setFormState({
        id: target.id,
        program: target.program,
        academicYear: target.academicYear || 'AY 2024–2025',
        tuitionPerUnit: target.tuitionPerUnit ?? 650.0,
        labFeePerUnit: target.labFeePerUnit ?? 1200.0,
        installmentCharge: target.installmentCharge ?? 500.0,
        downpaymentMinimumPercent: target.downpaymentMinimumPercent ?? 30,
        prelimPercent: target.prelimPercent ?? 25,
        midtermPercent: target.midtermPercent ?? 25,
        finalPercent: target.finalPercent ?? 20,
      });
      setOtherChargeRows(getDynamicOtherCharges(target.id));
    }
  };

  const handleInputChange = (field, value) => {
    const num = Number(value);
    setFormState((prev) => ({
      ...prev,
      [field]: Number.isNaN(num) ? value : num,
    }));
  };

  const handleAddChargeRow = () => {
    setErrorMessage(null);
    const usedIds = new Set(otherChargeRows.map((r) => r.chargeItemId));
    const nextAvailable = activeCatalogItems.find((c) => !usedIds.has(c.id)) || activeCatalogItems[0];
    if (!nextAvailable) {
      setErrorMessage('Create or activate a Charge Catalog item first.');
      return;
    }
    setOtherChargeRows((prev) => [
      ...prev,
      {
        id: `oc-draft-${Date.now()}`,
        chargeItemId: nextAvailable.id,
        basis: nextAvailable.defaultBasis || 'flat',
        amount: nextAvailable.defaultAmount ?? 0,
        applicability: 'All Students',
      },
    ]);
  };

  const handleUpdateChargeRow = (idx, field, value) => {
    setErrorMessage(null);
    setOtherChargeRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === 'chargeItemId') {
          const item = catalog.find((c) => c.id === value);
          return {
            ...row,
            chargeItemId: value,
            basis: item?.defaultBasis || row.basis,
            amount: item?.defaultAmount ?? row.amount,
          };
        }
        return {
          ...row,
          [field]: field === 'amount' ? Number(value) : value,
        };
      })
    );
  };

  const handleRemoveChargeRow = (idx) => {
    setErrorMessage(null);
    setOtherChargeRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateCatalogItem = (e) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      const created = createChargeCatalogItem(newCatalogItem);
      setNewCatalogItem({
        code: '',
        name: '',
        description: '',
        category: 'Miscellaneous',
        defaultBasis: 'flat',
        defaultAmount: 500,
      });
      setToastMessage(`Added Charge Catalog item ${created.code} — ${created.name}.`);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteCatalogItem = (itemId) => {
    setErrorMessage(null);
    try {
      deleteChargeCatalogItem(itemId);
      setToastMessage('Deleted unused Charge Catalog item.');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // Sample 26-unit assessment simulation (20 lec + 6 lab) using dynamic other charges
  const previewAssessment = useMemo(() => {
    return computeDynamicAssessmentBreakdown({
      tuitionPerUnit: formState.tuitionPerUnit,
      labFeePerUnit: formState.labFeePerUnit,
      lecUnits: 20,
      labUnits: 6,
      otherChargeRows,
      installmentCharge: formState.installmentCharge,
      paymentPlan: 'Installment',
      downpaymentMinimumPercent: formState.downpaymentMinimumPercent,
      prelimPercent: formState.prelimPercent,
      midtermPercent: formState.midtermPercent,
      finalPercent: formState.finalPercent,
    });
  }, [formState, otherChargeRows]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      saveDynamicTuitionConfiguration(currentRole, formState, otherChargeRows);
      setToastMessage(
        `Saved tuition & ${otherChargeRows.length} dynamic other-charge row(s) for ${formState.program}. Existing issued assessments remain locked to their original snapshots.`
      );
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const isAccountingOfficer = currentRole === 'accounting_officer';

  return (
    <div className="accounting-tuition-canvas-wrapper" data-testid="accounting-tuition-setup">
      <div className="accounting-tuition-bond-sheet">
        {/* Document Header */}
        <header className="accounting-tuition-header">
          <div className="accounting-tuition-title-block">
            <div className="accounting-header-top-line">
              <span className="role-officer-badge">
                <ShieldCheck size={14} />
                <span>Accounting Officer Workspace</span>
              </span>
              <span className="academic-term-badge">{formState.academicYear}</span>
            </div>
            <h1>Tuition &amp; Dynamic Other Charges Setup</h1>
            <p>
              Configure per-unit tuition, catalog-backed repeatable other charges, and installment schedules.
            </p>
          </div>
          <div className="navis-inline-actions" style={{ marginTop: '8px' }}>
            <button
              type="button"
              className="ui-btn ui-btn--outline ui-btn--sm"
              onClick={() => setShowCatalogPanel((v) => !v)}
            >
              <BookOpen size={14} />
              <span>{showCatalogPanel ? 'Hide Charge Catalog' : `Manage Charge Catalog (${catalog.length})`}</span>
            </button>
            {onNavigateToTargetedCharges && isAccountingOfficer && (
              <button
                type="button"
                className="ui-btn ui-btn--secondary ui-btn--sm"
                onClick={onNavigateToTargetedCharges}
              >
                <Tag size={14} />
                <span>Targeted Charges</span>
              </button>
            )}
          </div>
        </header>

        {!isAccountingOfficer && (
          <div className="access-notice-banner">
            <span>Read-only preview. Switch to Accounting Officer to save settings.</span>
          </div>
        )}

        {errorMessage && (
          <div className="navis-banner-error" role="alert" style={{ marginBottom: '12px' }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {toastMessage && (
          <div className="navis-banner-success" role="status" style={{ marginBottom: '12px' }}>
            <Check size={15} />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Inline Charge Catalog Manager Drawer (CR-001) */}
        {showCatalogPanel && (
          <section className="navis-card" style={{ marginBottom: '16px', background: '#f8fafc' }}>
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <BookOpen size={15} />
                <span>Institutional Charge Catalog</span>
              </h2>
              <span className="navis-card-meta">Referenced items cannot be deleted; deactivate instead</span>
            </div>

            {isAccountingOfficer && (
              <form onSubmit={handleCreateCatalogItem} className="navis-grid-4" style={{ alignItems: 'end' }}>
                <div className="navis-field">
                  <label htmlFor="cat-code">Code *</label>
                  <input
                    id="cat-code"
                    type="text"
                    className="navis-input"
                    placeholder="e.g. INS-MAR"
                    value={newCatalogItem.code}
                    onChange={(e) => setNewCatalogItem({ ...newCatalogItem, code: e.target.value })}
                    required
                  />
                </div>
                <div className="navis-field">
                  <label htmlFor="cat-name">Charge Name *</label>
                  <input
                    id="cat-name"
                    type="text"
                    className="navis-input"
                    placeholder="e.g. Marine Insurance Fee"
                    value={newCatalogItem.name}
                    onChange={(e) => setNewCatalogItem({ ...newCatalogItem, name: e.target.value })}
                    required
                  />
                </div>
                <div className="navis-field">
                  <label htmlFor="cat-cat">Category</label>
                  <select
                    id="cat-cat"
                    className="navis-select"
                    value={newCatalogItem.category}
                    onChange={(e) => setNewCatalogItem({ ...newCatalogItem, category: e.target.value })}
                  >
                    {CHARGE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="navis-field">
                  <label htmlFor="cat-amt">Default Amount (₱)</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      id="cat-amt"
                      type="number"
                      min="0"
                      step="0.01"
                      className="navis-input"
                      value={newCatalogItem.defaultAmount}
                      onChange={(e) =>
                        setNewCatalogItem({ ...newCatalogItem, defaultAmount: Number(e.target.value) })
                      }
                    />
                    <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">
                      <Plus size={14} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="navis-table-wrap" style={{ background: '#ffffff' }}>
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th className="navis-num">Default</th>
                    <th className="navis-num">Refs</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((item) => {
                    const refs = getChargeItemReferenceCount(item.id);
                    return (
                      <tr key={item.id}>
                        <td><strong>{item.code}</strong></td>
                        <td>{item.name}</td>
                        <td>{item.category}</td>
                        <td className="navis-num">{formatPHP(item.defaultAmount)}</td>
                        <td className="navis-num">{refs}</td>
                        <td>
                          <StatusBadge
                            status={item.status === 'active' ? 'cleared' : 'hold'}
                            label={item.status === 'active' ? 'Active' : 'Inactive'}
                          />
                        </td>
                        <td>
                          {isAccountingOfficer && (
                            <div className="navis-inline-actions">
                              <button
                                type="button"
                                className="ui-btn ui-btn--outline ui-btn--sm"
                                onClick={() => toggleChargeCatalogItemStatus(item.id)}
                              >
                                <Power size={12} />
                                <span>{item.status === 'active' ? 'Deactivate' : 'Activate'}</span>
                              </button>
                              <button
                                type="button"
                                className="ui-btn ui-btn--ghost ui-btn--sm"
                                onClick={() => handleDeleteCatalogItem(item.id)}
                                title={refs > 0 ? 'Referenced item cannot be deleted' : 'Delete item'}
                              >
                                <Trash2 size={13} color={refs > 0 ? '#94a3b8' : '#dc2626'} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Program Selection Bar */}
        <div className="program-selection-card">
          <div className="program-select-label-group">
            <label htmlFor="program-selector">Degree Program</label>
            <p>Select a course to configure per-unit tuition and dynamic other-charge rows.</p>
          </div>
          <div className="program-select-control">
            <select
              id="program-selector"
              value={selectedProgramId}
              onChange={(e) => handleSelectProgram(e.target.value)}
              className="program-dropdown"
            >
              {ratesList.map((rate) => (
                <option key={rate.id} value={rate.id}>
                  {rate.program} ({rate.academicYear || 'AY 2024–2025'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="tuition-settings-form">
          {/* SECTION 1: Core Per-Unit Tuition & Lab Rate */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">1</span>
              <span>Base Tuition &amp; Laboratory Unit Rates</span>
            </div>
          </div>

          <div className="navis-grid-2" style={{ marginBottom: '16px' }}>
            <div className="tuition-field-group">
              <label htmlFor="field-tuition-unit">Tuition Rate per Unit (₱) *</label>
              <input
                id="field-tuition-unit"
                type="number"
                step="0.01"
                min="0"
                value={formState.tuitionPerUnit}
                onChange={(e) => handleInputChange('tuitionPerUnit', e.target.value)}
                className="tuition-input-field tabular-nums"
                required
              />
              <span className="field-hint">Standard per-unit assessment multiplier.</span>
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-lab-unit">Laboratory Fee per Lab Unit (₱) *</label>
              <input
                id="field-lab-unit"
                type="number"
                step="0.01"
                min="0"
                value={formState.labFeePerUnit}
                onChange={(e) => handleInputChange('labFeePerUnit', e.target.value)}
                className="tuition-input-field tabular-nums"
                required
              />
              <span className="field-hint">Per-unit rate for laboratory credit units.</span>
            </div>
          </div>

          {/* SECTION 2: Dynamic Repeatable Other Charges (CR-001) */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">2</span>
              <span>Dynamic Other Charges ({otherChargeRows.length})</span>
            </div>
            <div className="navis-inline-actions">
              <div className="subtotal-pill">
                <span>Other Charges Total:</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.otherChargesTotal)}</strong>
              </div>
              {isAccountingOfficer && (
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  onClick={handleAddChargeRow}
                >
                  <Plus size={14} />
                  <span>Add Charge Row</span>
                </button>
              )}
            </div>
          </div>

          <div className="navis-table-wrap" style={{ marginBottom: '16px' }}>
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Charge Item (Catalog)</th>
                  <th>Basis</th>
                  <th>Amount (₱)</th>
                  <th>Applicability</th>
                  <th style={{ width: '56px' }}>Remove</th>
                </tr>
              </thead>
              <tbody>
                {otherChargeRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                      No other charges configured. Click &ldquo;Add Charge Row&rdquo; to attach items from the Charge Catalog.
                    </td>
                  </tr>
                ) : (
                  otherChargeRows.map((row, idx) => (
                    <tr key={row.id || idx}>
                      <td>
                        <select
                          aria-label={`Charge item row ${idx + 1}`}
                          className="navis-select"
                          value={row.chargeItemId}
                          onChange={(e) => handleUpdateChargeRow(idx, 'chargeItemId', e.target.value)}
                          disabled={!isAccountingOfficer}
                        >
                          {catalog.map((item) => (
                            <option key={item.id} value={item.id} disabled={item.status !== 'active' && item.id !== row.chargeItemId}>
                              {item.code} — {item.name}{item.status !== 'active' ? ' (Inactive)' : ''}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          aria-label={`Charge basis row ${idx + 1}`}
                          className="navis-select"
                          value={row.basis}
                          onChange={(e) => handleUpdateChargeRow(idx, 'basis', e.target.value)}
                          disabled={!isAccountingOfficer}
                        >
                          <option value="flat">Flat</option>
                          <option value="per_unit">Per Unit</option>
                        </select>
                      </td>
                      <td>
                        <input
                          aria-label={`Charge amount row ${idx + 1}`}
                          type="number"
                          min="0"
                          step="0.01"
                          className="navis-input navis-num"
                          value={row.amount}
                          onChange={(e) => handleUpdateChargeRow(idx, 'amount', e.target.value)}
                          disabled={!isAccountingOfficer}
                          required
                        />
                      </td>
                      <td>
                        <select
                          aria-label={`Charge applicability row ${idx + 1}`}
                          className="navis-select"
                          value={row.applicability || 'All Students'}
                          onChange={(e) => handleUpdateChargeRow(idx, 'applicability', e.target.value)}
                          disabled={!isAccountingOfficer}
                        >
                          {CHARGE_APPLICABILITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ui-icon-btn"
                          onClick={() => handleRemoveChargeRow(idx)}
                          disabled={!isAccountingOfficer}
                          title="Remove charge row"
                          aria-label={`Remove charge row ${idx + 1}`}
                        >
                          <Trash2 size={14} color="#dc2626" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* SECTION 3: Course Installment Charge & Schedule */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">3</span>
              <span>Course Installment Charge &amp; Payment Schedule</span>
            </div>
          </div>

          <div className="installment-charge-card">
            <div className="installment-charge-header">
              <div className="installment-icon-box">
                <Receipt size={18} color="#042B4E" />
              </div>
              <div className="installment-title-box">
                <h4>Course Installment Plan Configuration</h4>
                <p>Applied when a student selects installment billing; issued assessments preserve their original snapshot.</p>
              </div>
            </div>

            <div className="installment-input-row">
              <div className="installment-field-wrapper">
                <label htmlFor="field-installment-charge">Course Installment Charge (₱) *</label>
                <div className="input-currency-adornment">
                  <span className="currency-prefix">₱</span>
                  <input
                    id="field-installment-charge"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formState.installmentCharge}
                    onChange={(e) => handleInputChange('installmentCharge', e.target.value)}
                    className="installment-charge-input tabular-nums"
                    required
                  />
                </div>
              </div>
              <div className="installment-badge-display">
                <span className="applied-program-tag">{formState.program}</span>
                <span className="installment-policy-text">
                  Policy thresholds remain configurable via TUITION_POLICY (D-03 pending owner confirmation).
                </span>
              </div>
            </div>

            <div className="schedule-split-row">
              <div className="split-field">
                <label htmlFor="split-dp">Downpayment (%)</label>
                <input
                  id="split-dp"
                  type="number"
                  min="1"
                  max="100"
                  value={formState.downpaymentMinimumPercent}
                  onChange={(e) => handleInputChange('downpaymentMinimumPercent', e.target.value)}
                  className="split-input tabular-nums"
                />
              </div>
              <div className="split-field">
                <label htmlFor="split-prelim">Prelim (%)</label>
                <input
                  id="split-prelim"
                  type="number"
                  min="0"
                  max="100"
                  value={formState.prelimPercent}
                  onChange={(e) => handleInputChange('prelimPercent', e.target.value)}
                  className="split-input tabular-nums"
                />
              </div>
              <div className="split-field">
                <label htmlFor="split-midterm">Midterm (%)</label>
                <input
                  id="split-midterm"
                  type="number"
                  min="0"
                  max="100"
                  value={formState.midtermPercent}
                  onChange={(e) => handleInputChange('midtermPercent', e.target.value)}
                  className="split-input tabular-nums"
                />
              </div>
              <div className="split-field">
                <label htmlFor="split-final">Final (%)</label>
                <input
                  id="split-final"
                  type="number"
                  min="0"
                  max="100"
                  value={formState.finalPercent}
                  onChange={(e) => handleInputChange('finalPercent', e.target.value)}
                  className="split-input tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: Live Assessment Preview Calculator */}
          <div className="assessment-preview-container">
            <div className="preview-header">
              <Calculator size={16} />
              <span>Live Assessment Preview (Sample 26 Units: 20 Lec + 6 Lab)</span>
            </div>

            <div className="preview-summary-grid">
              <div className="preview-line-item">
                <span>Tuition ({previewAssessment.totalUnits} units)</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.tuitionTotal)}</strong>
              </div>
              <div className="preview-line-item">
                <span>Laboratory Units (6 lab units)</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.labUnitsTotal)}</strong>
              </div>
              <div className="preview-line-item">
                <span>Dynamic Other Charges ({otherChargeRows.length} items)</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.otherChargesTotal)}</strong>
              </div>
              <div className="preview-line-item">
                <span>Course Installment Charge</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.installmentFee)}</strong>
              </div>
              <div className="preview-line-item preview-total-row">
                <span>Estimated Gross Assessment</span>
                <strong className="tabular-nums">{formatPHP(previewAssessment.grossTotal)}</strong>
              </div>
            </div>
          </div>

          {/* Save Footer */}
          <div className="tuition-form-footer" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button
              type="submit"
              className="ui-btn ui-btn--primary"
              disabled={!isAccountingOfficer}
            >
              <Check size={15} />
              <span>Save Tuition &amp; Dynamic Charges</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
