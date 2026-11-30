import React, { useState, useEffect, useMemo } from 'react';
import { 
  getReceiptSeries, 
  subscribeReceiptSeries, 
  assignReceiptSeries 
} from '../data/examMockData';
import { 
  Ticket, 
  Check, 
  Receipt 
} from 'lucide-react';
import './CashierSeriesManager.css';

const AVAILABLE_CASHIERS = [
  { id: 'usr-cashier-01', name: 'Lourdes Bautista (Cashier)' },
  { id: 'usr-cashier-02', name: 'Maritess Gomez (Cashier Assistant)' },
  { id: 'usr-cashier-03', name: 'Elena Cruz (Senior Cashier)' },
];

export default function CashierSeriesManager({ onNavigateToPOS }) {
  const [seriesList, setSeriesList] = useState(getReceiptSeries());
  const [toastMessage, setToastMessage] = useState(null);

  // Form State
  const [formState, setFormState] = useState({
    cashierId: 'usr-cashier-01',
    cashierName: 'Lourdes Bautista (Cashier)',
    seriesPrefix: 'OR-2024-',
    startNumber: 20001,
    endNumber: 30000,
    notes: 'Allocated 2nd Semester receipt booklet range for Station 1.',
  });

  // Sync with store
  useEffect(() => {
    const unsub = subscribeReceiptSeries((updated) => setSeriesList(updated));
    return () => unsub();
  }, []);

  const totalReceiptsInRange = useMemo(() => {
    const start = parseInt(formState.startNumber, 10) || 0;
    const end = parseInt(formState.endNumber, 10) || 0;
    return Math.max(0, end - start + 1);
  }, [formState.startNumber, formState.endNumber]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCashierChange = (cId) => {
    const target = AVAILABLE_CASHIERS.find((c) => c.id === cId);
    setFormState((prev) => ({
      ...prev,
      cashierId: cId,
      cashierName: target ? target.name : prev.cashierName,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const start = parseInt(formState.startNumber, 10);
    const end = parseInt(formState.endNumber, 10);

    if (end <= start) {
      alert('End number must be greater than start number.');
      return;
    }

    assignReceiptSeries(formState);
    showToast(`Assigned receipt range ${formState.seriesPrefix}${start} - ${end} to ${formState.cashierName}.`);
  };

  return (
    <div className="cashier-series-canvas-wrapper">
      <div className="cashier-series-bond-sheet">
        {/* Document Header */}
        <header className="series-header-strip">
          <div className="series-title-block">
            <div className="series-tag-row">
              <span className="gate-pill-badge">Gate 14A</span>
              <span className="term-pill-badge">Fiscal Year 2024–2025</span>
            </div>
            <h1>Receipt Series Assignment</h1>
            <p>Assign pre-numbered Official Receipt ranges to authorized Cashiers for collection.</p>
          </div>

          {onNavigateToPOS && (
            <button
              type="button"
              className="btn-open-pos-link"
              onClick={onNavigateToPOS}
            >
              <Receipt size={15} />
              <span>Open Cashier POS Register →</span>
            </button>
          )}
        </header>

        {/* Assignment Form */}
        <form onSubmit={handleSubmit} className="series-assignment-form">
          <div className="form-section-label">
            <span className="section-number-dot">1</span>
            <span>Assign New Official Receipt Series</span>
          </div>

          <div className="series-form-grid">
            <div className="series-field-group">
              <label htmlFor="cashier-select">Assigned Cashier *</label>
              <select
                id="cashier-select"
                className="series-form-select"
                value={formState.cashierId}
                onChange={(e) => handleCashierChange(e.target.value)}
                required
              >
                {AVAILABLE_CASHIERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="field-hint-text">Select authorized cashier window.</span>
            </div>

            <div className="series-field-group">
              <label htmlFor="series-prefix">Series Prefix *</label>
              <input
                id="series-prefix"
                type="text"
                className="series-form-input"
                value={formState.seriesPrefix}
                onChange={(e) => setFormState({ ...formState, seriesPrefix: e.target.value })}
                required
              />
              <span className="field-hint-text">Institutional series code (e.g. OR-2024-).</span>
            </div>

            <div className="series-field-group">
              <label htmlFor="start-number">Start Number *</label>
              <input
                id="start-number"
                type="number"
                min="1"
                className="series-form-input tabular-nums"
                value={formState.startNumber}
                onChange={(e) => setFormState({ ...formState, startNumber: e.target.value })}
                required
              />
              <span className="field-hint-text">First physical receipt number in booklet.</span>
            </div>

            <div className="series-field-group">
              <label htmlFor="end-number">End Number *</label>
              <input
                id="end-number"
                type="number"
                min="1"
                className="series-form-input tabular-nums"
                value={formState.endNumber}
                onChange={(e) => setFormState({ ...formState, endNumber: e.target.value })}
                required
              />
              <span className="field-hint-text">Final receipt number in allocated series.</span>
            </div>
          </div>

          {/* Allocation Calculation Preview Box */}
          <div className="allocation-preview-card">
            <div className="alloc-stat-col">
              <span className="alloc-label">Total Receipts in Range:</span>
              <strong className="alloc-value tabular-nums">
                {totalReceiptsInRange.toLocaleString()} Receipts
              </strong>
            </div>
            <div className="alloc-stat-col">
              <span className="alloc-label">Sample Range Format:</span>
              <strong className="alloc-code-value">
                {formState.seriesPrefix}{String(formState.startNumber).padStart(6, '0')} to {formState.seriesPrefix}{String(formState.endNumber).padStart(6, '0')}
              </strong>
            </div>
          </div>

          <div className="series-notes-group">
            <label htmlFor="series-notes">Assignment Remarks / Vault Custody Log</label>
            <input
              id="series-notes"
              type="text"
              className="series-form-input"
              value={formState.notes}
              onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
            />
          </div>

          {/* Existing Assigned Series Roster */}
          <div className="series-roster-section">
            <div className="roster-header-line">
              <div className="roster-header-title">
                <Ticket size={16} color="#042B4E" />
                <h4>Active Cashier Receipt Series</h4>
              </div>
              <span className="roster-count-tag">
                Showing {seriesList.length} of {seriesList.length} Receipt Series
              </span>
            </div>

            <table className="series-roster-table">
              <thead>
                <tr>
                  <th>Series Prefix</th>
                  <th>Assigned Cashier</th>
                  <th>Allocated Range</th>
                  <th>Current Number</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {seriesList.map((s) => {
                  const rem = Math.max(0, s.endNumber - s.currentNumber + 1);
                  return (
                    <tr key={s.id}>
                      <td className="prefix-cell">
                        <strong>{s.seriesPrefix}</strong>
                      </td>
                      <td className="cashier-cell">
                        <strong>{s.cashierName}</strong>
                        <span className="cell-sub-text">Allocated: {s.allocatedDate || '2024-01-02'}</span>
                      </td>
                      <td className="tabular-nums range-cell">
                        {s.seriesPrefix}{String(s.startNumber).padStart(6, '0')} – {s.seriesPrefix}{String(s.endNumber).padStart(6, '0')}
                      </td>
                      <td className="tabular-nums current-cell">
                        <strong>{s.seriesPrefix}{String(s.currentNumber).padStart(6, '0')}</strong>
                      </td>
                      <td className="tabular-nums rem-cell">
                        {rem.toLocaleString()} Remaining
                      </td>
                      <td>
                        <span className={`series-status-tag ${s.status === 'Active' ? 'tag-active' : 'tag-exhausted'}`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Grounded Footer */}
          <footer className="series-footer-strip">
            <div className="footer-toast-slot">
              {toastMessage && (
                <span className="toast-success-badge">✓ {toastMessage}</span>
              )}
            </div>
            <button type="submit" className="btn-assign-series">
              <Check size={16} />
              <span>Assign Receipt Series</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
