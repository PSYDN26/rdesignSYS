import React, { useState, useEffect, useMemo } from 'react';
import { 
  getTuitionRates, 
  saveTuitionRate, 
  subscribeTuitionRates 
} from '../data/examMockData';
import { 
  Check, 
  Calculator, 
  ShieldCheck, 
  Receipt,
  Edit2
} from 'lucide-react';
import './AccountingTuitionSetup.css';

export default function AccountingTuitionSetup({ currentRole = 'accounting_officer' }) {
  const [ratesList, setRatesList] = useState(getTuitionRates());
  const [selectedProgramId, setSelectedProgramId] = useState(
    ratesList[0]?.id || 'tr-bsmt-2024'
  );
  const [toastMessage, setToastMessage] = useState(null);

  // Sync with live data store
  useEffect(() => {
    const unsub = subscribeTuitionRates((updated) => {
      setRatesList(updated);
    });
    return () => unsub();
  }, []);

  // Find currently active rate
  const activeRate = useMemo(() => {
    return ratesList.find((r) => r.id === selectedProgramId) || ratesList[0] || {};
  }, [ratesList, selectedProgramId]);

  // Form State initialized to active program
  const [formState, setFormState] = useState({
    id: activeRate.id || '',
    program: activeRate.program || 'BS Marine Transportation (BSMT)',
    academicYear: activeRate.academicYear || 'AY 2024–2025',
    tuitionPerUnit: activeRate.tuitionPerUnit ?? 650.0,
    labFeePerUnit: activeRate.labFeePerUnit ?? 1200.0,
    registrationFee: activeRate.registrationFee ?? 1500.0,
    medicalDentalFee: activeRate.medicalDentalFee ?? 850.0,
    libraryFee: activeRate.libraryFee ?? 600.0,
    athleticFee: activeRate.athleticFee ?? 500.0,
    multimediaFee: activeRate.multimediaFee ?? 450.0,
    developmentFee: activeRate.developmentFee ?? 750.0,
    simulatorHallFee: activeRate.simulatorHallFee ?? 3500.0,
    installmentCharge: activeRate.installmentCharge ?? 500.0, // course-specific
    downpaymentMinimumPercent: activeRate.downpaymentMinimumPercent ?? 30,
    prelimPercent: activeRate.prelimPercent ?? 25,
    midtermPercent: activeRate.midtermPercent ?? 25,
    finalPercent: activeRate.finalPercent ?? 20,
  });

  // When selection changes, update form fields
  const handleSelectProgram = (rateId) => {
    setSelectedProgramId(rateId);
    const target = ratesList.find((r) => r.id === rateId);
    if (target) {
      setFormState({
        id: target.id,
        program: target.program,
        academicYear: target.academicYear || 'AY 2024–2025',
        tuitionPerUnit: target.tuitionPerUnit ?? 650.0,
        labFeePerUnit: target.labFeePerUnit ?? 1200.0,
        registrationFee: target.registrationFee ?? 1500.0,
        medicalDentalFee: target.medicalDentalFee ?? 850.0,
        libraryFee: target.libraryFee ?? 600.0,
        athleticFee: target.athleticFee ?? 500.0,
        multimediaFee: target.multimediaFee ?? 450.0,
        developmentFee: target.developmentFee ?? 750.0,
        simulatorHallFee: target.simulatorHallFee ?? 3500.0,
        installmentCharge: target.installmentCharge ?? 500.0,
        downpaymentMinimumPercent: target.downpaymentMinimumPercent ?? 30,
        prelimPercent: target.prelimPercent ?? 25,
        midtermPercent: target.midtermPercent ?? 25,
        finalPercent: target.finalPercent ?? 20,
      });
    }
  };

  const handleInputChange = (field, value) => {
    const num = Number(value);
    setFormState((prev) => ({
      ...prev,
      [field]: Number.isNaN(num) ? value : num,
    }));
  };

  // Calculations
  const calculatedMiscTotal = useMemo(() => {
    return (
      Number(formState.registrationFee || 0) +
      Number(formState.medicalDentalFee || 0) +
      Number(formState.libraryFee || 0) +
      Number(formState.athleticFee || 0) +
      Number(formState.multimediaFee || 0) +
      Number(formState.developmentFee || 0)
    );
  }, [formState]);

  // Standard sample 26.0 units assessment simulation (20 lec + 6 lab)
  const previewAssessment = useMemo(() => {
    const lecUnits = 20.0;
    const labUnits = 6.0;
    const totalUnits = lecUnits + labUnits;
    const tuitionTotal = totalUnits * Number(formState.tuitionPerUnit || 0);
    const labTotal =
      labUnits * Number(formState.labFeePerUnit || 0) +
      Number(formState.simulatorHallFee || 0);
    const miscTotal = calculatedMiscTotal;
    const installmentFee = Number(formState.installmentCharge || 0);
    const grossTotal = tuitionTotal + labTotal + miscTotal + installmentFee;

    const dpPercent = Number(formState.downpaymentMinimumPercent || 30);
    const prelimPercent = Number(formState.prelimPercent || 25);
    const midtermPercent = Number(formState.midtermPercent || 25);
    const finalPercent = Number(formState.finalPercent || 20);

    return {
      totalUnits,
      tuitionTotal,
      labTotal,
      miscTotal,
      installmentFee,
      grossTotal,
      downpayment: grossTotal * (dpPercent / 100),
      prelim: grossTotal * (prelimPercent / 100),
      midterm: grossTotal * (midtermPercent / 100),
      final: grossTotal * (finalPercent / 100),
    };
  }, [formState, calculatedMiscTotal]);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveTuitionRate(formState);
    setToastMessage(`Saved tuition and installment charges for ${formState.program}.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const isAccountingOfficer = currentRole === 'accounting_officer';

  return (
    <div className="accounting-tuition-canvas-wrapper">
      <div className="accounting-tuition-bond-sheet">
        {/* Document Header */}
        <header className="accounting-tuition-header">
          <div className="accounting-tuition-title-block">
            <div className="accounting-header-top-line">
              <span className="role-officer-badge">
                <ShieldCheck size={14} />
                <span>Accounting Officer Workspace</span>
              </span>
              <span className="academic-term-badge">
                {formState.academicYear}
              </span>
            </div>
            <h1>Tuition & Charges Configuration</h1>
            <p>Configure course fees, miscellaneous charges, and course installment rates.</p>
          </div>
        </header>

        {/* Role Access Notice (if non-accounting user views page) */}
        {!isAccountingOfficer && (
          <div className="access-notice-banner">
            <span>Read-only preview. Switch to Accounting Officer to save settings.</span>
          </div>
        )}

        {/* Program Selection Bar */}
        <div className="program-selection-card">
          <div className="program-select-label-group">
            <label htmlFor="program-selector">Degree Program</label>
            <p>Select a course to view or modify institutional fees.</p>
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
          {/* SECTION 1: Tuition Rate & Laboratory Fees */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">1</span>
              <span>Tuition Rate & Laboratory Fees</span>
            </div>
          </div>

          <div className="tuition-inputs-grid">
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
              <span className="field-hint">Standard per-unit lecture assessment rate.</span>
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-lab-unit">Laboratory Fee per Unit (₱) *</label>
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
              <span className="field-hint">Hands-on laboratory unit multiplier.</span>
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-simulator-fee">Simulator & Practical Hall Fee (₱) *</label>
              <input
                id="field-simulator-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.simulatorHallFee}
                onChange={(e) => handleInputChange('simulatorHallFee', e.target.value)}
                className="tuition-input-field tabular-nums"
                required
              />
              <span className="field-hint">Fixed facility and maritime simulator charge.</span>
            </div>
          </div>

          {/* SECTION 2: Standard Miscellaneous Fees */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">2</span>
              <span>Standard Miscellaneous Fees</span>
            </div>
            <div className="subtotal-pill">
              <span>Miscellaneous Total:</span>
              <strong className="tabular-nums">
                ₱{calculatedMiscTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </div>
          </div>

          <div className="misc-inputs-grid">
            <div className="tuition-field-group">
              <label htmlFor="field-reg-fee">Registration Fee (₱)</label>
              <input
                id="field-reg-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.registrationFee}
                onChange={(e) => handleInputChange('registrationFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-med-fee">Medical & Dental Fee (₱)</label>
              <input
                id="field-med-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.medicalDentalFee}
                onChange={(e) => handleInputChange('medicalDentalFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-lib-fee">Library Fee (₱)</label>
              <input
                id="field-lib-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.libraryFee}
                onChange={(e) => handleInputChange('libraryFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-ath-fee">Athletic Fee (₱)</label>
              <input
                id="field-ath-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.athleticFee}
                onChange={(e) => handleInputChange('athleticFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-media-fee">Multimedia & IT Fee (₱)</label>
              <input
                id="field-media-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.multimediaFee}
                onChange={(e) => handleInputChange('multimediaFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>

            <div className="tuition-field-group">
              <label htmlFor="field-dev-fee">Development Fee (₱)</label>
              <input
                id="field-dev-fee"
                type="number"
                step="0.01"
                min="0"
                value={formState.developmentFee}
                onChange={(e) => handleInputChange('developmentFee', e.target.value)}
                className="tuition-input-field tabular-nums"
              />
            </div>
          </div>

          {/* SECTION 3: Course-Specific Installment Charge & Schedule */}
          <div className="form-section-banner">
            <div className="section-banner-pill">
              <span className="section-pill-number">3</span>
              <span>Course Installment Charge & Payment Schedule</span>
            </div>
          </div>

          <div className="installment-charge-card">
            <div className="installment-charge-header">
              <div className="installment-icon-box">
                <Receipt size={18} color="#042B4E" />
              </div>
              <div className="installment-title-box">
                <h4>Separate Course Installment Charge</h4>
                <p>This fee applies to this specific program when Cadet chooses installment plan.</p>
              </div>
            </div>

            <div className="installment-input-row">
              <div className="installment-field-wrapper">
                <label htmlFor="field-installment-charge">
                  Course Installment Charge (₱) *
                </label>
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
                  Charged once per enrollment run upon installment selection.
                </span>
              </div>
            </div>

            {/* Split Schedule Percentages */}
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
              <h4>Live Assessment Preview (Sample 26.0 Units)</h4>
            </div>
            <div className="preview-body-grid">
              <div className="preview-calc-column">
                <div className="preview-calc-line">
                  <span>Tuition (26 Units @ ₱{Number(formState.tuitionPerUnit).toFixed(2)})</span>
                  <span className="tabular-nums">₱{previewAssessment.tuitionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="preview-calc-line">
                  <span>Laboratory & Simulator Fees</span>
                  <span className="tabular-nums">₱{previewAssessment.labTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="preview-calc-line">
                  <span>Miscellaneous Fees Total</span>
                  <span className="tabular-nums">₱{previewAssessment.miscTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="preview-calc-line preview-calc-highlight">
                  <span>Course Installment Charge</span>
                  <strong className="tabular-nums" style={{ color: '#D97706' }}>
                    + ₱{previewAssessment.installmentFee.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
                <div className="preview-calc-line preview-total-line">
                  <strong>Total Assessed Amount</strong>
                  <strong className="preview-total-amount tabular-nums">
                    ₱{previewAssessment.grossTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>

              {/* Installment Term Breakdown */}
              <div className="preview-milestones-column">
                <span className="milestone-label-title">Installment Schedule Milestones</span>
                <div className="milestones-box">
                  <div className="milestone-entry">
                    <span>Downpayment ({formState.downpaymentMinimumPercent}%)</span>
                    <strong className="tabular-nums">₱{previewAssessment.downpayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="milestone-entry">
                    <span>Prelim Exam ({formState.prelimPercent}%)</span>
                    <strong className="tabular-nums">₱{previewAssessment.prelim.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="milestone-entry">
                    <span>Midterm Exam ({formState.midtermPercent}%)</span>
                    <strong className="tabular-nums">₱{previewAssessment.midterm.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="milestone-entry">
                    <span>Final Exam ({formState.finalPercent}%)</span>
                    <strong className="tabular-nums">₱{previewAssessment.final.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: Program Comparison Roster */}
          <div className="existing-rates-table-block">
            <div className="table-caption-bar">
              <h4>Institutional Tuition Rate Roster</h4>
              <span className="table-count-label">Showing {ratesList.length} of {ratesList.length} Programs</span>
            </div>
            <div className="roster-table-scroll-wrap">
              <table className="rates-matrix-table">
                <thead>
                  <tr>
                    <th>Degree Program</th>
                    <th style={{ textAlign: 'right' }}>Tuition / Unit</th>
                    <th style={{ textAlign: 'right' }}>Lab / Unit</th>
                    <th style={{ textAlign: 'right' }}>Simulator Fee</th>
                    <th style={{ textAlign: 'right' }}>Installment Charge</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ratesList.map((rate) => {
                    const isSelected = rate.id === selectedProgramId;
                    return (
                      <tr key={rate.id} className={isSelected ? 'row-selected' : ''}>
                        <td className="program-cell">
                          <strong>{rate.program}</strong>
                          <span className="cell-sub">{rate.academicYear || 'AY 2024–2025'}</span>
                        </td>
                        <td className="tabular-nums text-right">
                          ₱{Number(rate.tuitionPerUnit).toFixed(2)}
                        </td>
                        <td className="tabular-nums text-right">
                          ₱{Number(rate.labFeePerUnit).toFixed(2)}
                        </td>
                        <td className="tabular-nums text-right">
                          ₱{Number(rate.simulatorHallFee || 0).toFixed(2)}
                        </td>
                        <td className="tabular-nums text-right installment-col-highlight">
                          ₱{Number(rate.installmentCharge || 500).toFixed(2)}
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn-select-rate"
                            onClick={() => handleSelectProgram(rate.id)}
                          >
                            <Edit2 size={12} />
                            <span>{isSelected ? 'Editing' : 'Edit'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pinned Document Footer */}
          <footer className="accounting-tuition-footer">
            <div className="footer-status-text">
              {toastMessage ? (
                <span className="toast-success-text">✓ {toastMessage}</span>
              ) : (
                <span className="instruction-subtext">Click below to commit updated rates to database.</span>
              )}
            </div>
            <button type="submit" className="btn-save-tuition">
              <Check size={16} />
              <span>Save Tuition & Charges</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
