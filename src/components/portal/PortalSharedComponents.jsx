import React, { useState } from 'react';
import {
  Info,
  CreditCard,
  Printer,
  ShieldAlert,
  Lock,
  ExternalLink,
} from 'lucide-react';
import crestEmblem from '../../assets/SCMBT_Crest.png';
import { CompactCard, EmptyState } from '../ui/UIPrimitives';
import StatusBadge from '../ui/StatusBadge';
import { getTargetedChargesForStudent } from '../../services/cr001DomainService';
import './portal.css';

export function PortalSimulationBanner({
  title = 'Synthetic Preview Mode',
  message = 'Displayed records use synthetic development data. Live Supabase persistence and server-enforced RLS will be connected in Prompt 03.',
}) {
  return (
    <div className="portal-sim-banner" role="note">
      <Info size={15} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2, color: '#042a4e' }} />
      <div>
        <strong>{title}:</strong> {message}
      </div>
    </div>
  );
}

export function PortalScheduleTable({ subjects = [], emptyLabel = 'No Registrar-confirmed class schedule yet.' }) {
  if (!subjects || subjects.length === 0) {
    return <EmptyState title="No Confirmed Schedule" description={emptyLabel} />;
  }
  return (
    <div className="portal-table-wrap">
      <table className="portal-table">
        <thead>
          <tr>
            <th>Subject Code</th>
            <th>Descriptive Title</th>
            <th>Section</th>
            <th>Schedule &amp; Room</th>
            <th className="num">Units</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((sub, idx) => (
            <tr key={`${sub.code}-${idx}`}>
              <td className="ui-cell-nowrap"><strong>{sub.code}</strong></td>
              <td>{sub.title}</td>
              <td className="ui-cell-nowrap">{sub.sectionCode || 'Assigned'}</td>
              <td>{sub.schedule || 'TBA'}</td>
              <td className="num">{Number(sub.units || 0).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PortalAssessmentView({ assessment, onPayClick }) {
  if (!assessment) {
    return (
      <EmptyState
        title="No Issued Assessment"
        description="Your tuition assessment will appear here once Registrar confirms your subject load and Accounting issues the assessment."
      />
    );
  }
  const fmt = (val) => `₱${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const assignedTargeted = assessment.cadetNumber
    ? getTargetedChargesForStudent(assessment.cadetNumber)
    : [];
  const targetedTotal = assignedTargeted.reduce((sum, tc) => sum + Number(tc.amount || 0), 0);
  const adjustedTotal = Number(assessment.totalAssessment || 0) + targetedTotal;
  const adjustedBalance = Math.max(0, adjustedTotal - Number(assessment.paidAmount || 0));

  return (
    <CompactCard
      title={`Assessment ${assessment.assessmentNumber}`}
      meta={`${assessment.academicYear || assessment.academicTerm || 'AY 2024–2025'}${assessment.semester ? ` • ${assessment.semester}` : ''}`}
      actions={
        <div className="portal-inline-actions">
          <StatusBadge
            status={adjustedBalance <= 0 ? 'cleared' : 'pending'}
            label={adjustedBalance <= 0 ? 'Paid' : (assessment.status || 'Pending Payment')}
          />
          {onPayClick && adjustedBalance > 0 && (
            <button type="button" className="ui-btn ui-btn--primary" onClick={onPayClick}>
              <CreditCard size={14} />
              <span>Pay Assessment</span>
            </button>
          )}
        </div>
      }
    >
      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Fee Component</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Tuition Fee ({Number(assessment.totalUnits || 0).toFixed(1)} units)</td>
              <td className="num">{fmt(assessment.tuitionFee ?? assessment.tuitionTotal)}</td>
            </tr>
            <tr>
              <td>Laboratory &amp; Simulator Fees</td>
              <td className="num">{fmt(assessment.laboratoryFee ?? assessment.labTotal)}</td>
            </tr>
            <tr>
              <td>Miscellaneous &amp; Other Charges</td>
              <td className="num">{fmt(assessment.miscellaneousFees ?? assessment.miscTotal)}</td>
            </tr>
            {Number(assessment.installmentCharge || 0) > 0 && (
              <tr>
                <td>Installment Service Charge</td>
                <td className="num">{fmt(assessment.installmentCharge)}</td>
              </tr>
            )}
            {assignedTargeted.map((tc) => (
              <tr key={tc.id} style={{ background: '#fffbeb' }}>
                <td>
                  <strong>[Targeted Charge] {tc.chargeName}</strong> — {tc.remarks} (Due {tc.dueDate})
                </td>
                <td className="num"><strong>{fmt(tc.amount)}</strong></td>
              </tr>
            ))}
            <tr className="portal-doc-term-row">
              <td>Total Issued Assessment &amp; Posted Charges</td>
              <td className="num">{fmt(adjustedTotal)}</td>
            </tr>
            <tr>
              <td>Verified Payments Posted</td>
              <td className="num">{fmt(assessment.paidAmount)}</td>
            </tr>
            <tr className="portal-doc-term-row">
              <td>Current Remaining Balance</td>
              <td className="num">{fmt(adjustedBalance)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </CompactCard>
  );
}

export function PortalPayAssessmentShell({ assessment, payerLabel }) {
  const [checkoutState, setCheckoutState] = useState('idle'); // 'idle' | 'sandbox_pending'
  const fmt = (val) => `₱${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div className="portal-form-stack">
      <PortalSimulationBanner
        title="Online Checkout Contract (Prompt 04 — Pending Owner Decision D-02)"
        message="No live payment provider is activated yet. In production, the checkout amount and currency are derived exclusively on the server from the issued assessment, and payment status updates only after verified webhook settlement (never from a browser redirect)."
      />

      <CompactCard
        title="Online Payment Checkout"
        meta={assessment ? `Issued Assessment: ${assessment.assessmentNumber}` : 'No active assessment'}
      >
        {!assessment ? (
          <EmptyState
            title="No Payable Assessment"
            description="An issued assessment is required before initiating an online payment checkout."
          />
        ) : (
          <div className="portal-form-stack">
            <div className="portal-kv-grid">
              <div className="portal-kv-item">
                <span className="portal-kv-label">Payer</span>
                <span className="portal-kv-value">{payerLabel}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Server-Derived Balance (PHP)</span>
                <span className="portal-kv-value">{fmt(assessment.balance)}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Gateway Provider</span>
                <span className="portal-kv-value">Provider-Neutral Adapter (Pending Approval D-02)</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Checkout Status</span>
                <span className="portal-kv-value">
                  {checkoutState === 'sandbox_pending'
                    ? 'Pending Webhook Verification (Sandbox Simulation)'
                    : 'Ready to Initialize Sandbox Session'}
                </span>
              </div>
            </div>

            <div className="portal-inline-actions">
              <button
                type="button"
                className="ui-btn ui-btn--primary"
                onClick={() => setCheckoutState('sandbox_pending')}
                disabled={assessment.balance <= 0}
              >
                <ExternalLink size={14} />
                <span>Simulate Provider-Hosted Checkout</span>
              </button>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                <Lock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                No card details collected here. No Cashier POS controls exposed.
              </span>
            </div>

            {checkoutState === 'sandbox_pending' && (
              <div className="portal-toast">
                Sandbox checkout session created (Pending). Payment will NOT be marked Paid until a signed server webhook confirms settlement (Prompt 04).
              </div>
            )}
          </div>
        )}
      </CompactCard>
    </div>
  );
}

export function PortalPaymentHistoryView({ payments = [], allowReceiptPrint = true }) {
  const fmt = (val) => `₱${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  if (!payments || payments.length === 0) {
    return (
      <EmptyState
        title="No Verified Payments Yet"
        description="Verified cashier and online gateway settlements will appear here."
      />
    );
  }

  return (
    <div className="portal-table-wrap">
      <table className="portal-table">
        <thead>
          <tr>
            <th>Receipt No.</th>
            <th>Date</th>
            <th>Channel / Mode</th>
            <th>Reference</th>
            <th className="num">Amount</th>
            <th>Status</th>
            {allowReceiptPrint && <th className="num">Receipt</th>}
          </tr>
        </thead>
        <tbody>
          {payments.map((p, idx) => (
            <tr key={`${p.receiptNumber || idx}`}>
              <td className="ui-cell-nowrap"><strong>{p.receiptNumber || 'Pending OR'}</strong></td>
              <td className="ui-cell-nowrap">{p.date}</td>
              <td>{p.channel}</td>
              <td className="ui-cell-nowrap">{p.referenceNo || '—'}</td>
              <td className="num">{fmt(p.amount)}</td>
              <td>
                <StatusBadge status="cleared" label={p.status || 'Verified'} />
              </td>
              {allowReceiptPrint && (
                <td className="num">
                  <button
                    type="button"
                    className="ui-btn ui-btn--secondary"
                    onClick={() => window.print()}
                  >
                    <Printer size={13} />
                    <span>Print OR</span>
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * View-Only Academic Record Preview (F80)
 * Visual reference: NAVIS_V3_Screen_Architecture/academic-record-viewer.html
 * Strictly NO print or export button for Student; uses published grades only;
 * preserves repeated subject attempts. Full Registrar/API viewer finalized in Prompt 05.
 */
export function PortalAcademicRecordPreview({ student, publishedTerms = [], onRequestTranscript }) {
  const flatSubjects = publishedTerms.flatMap((t) => t.subjects || []);
  const earnedUnits = flatSubjects
    .filter((s) => s.gradeStatus === 'Passed')
    .reduce((sum, s) => sum + Number(s.units || 0), 0);

  return (
    <div className="portal-form-stack">
      <div className="portal-inline-actions" style={{ justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, color: '#475569' }}>
          View-only published academic record. Repeated subject attempts are preserved. Official transcripts require Registrar issuance.
        </span>
        {onRequestTranscript && (
          <button type="button" className="ui-btn ui-btn--primary" onClick={onRequestTranscript}>
            <span>Request Official Transcript</span>
          </button>
        )}
      </div>

      <article className="portal-doc-paper" data-restricted="true" aria-label="Academic Record (View Only)">
        <header className="portal-doc-header">
          <img src={crestEmblem} alt="SCMBT Official Crest" className="portal-doc-crest" />
          <div className="portal-doc-school">
            SOUTHWESTERN COLLEGE OF MARITIME,<br />BUSINESS AND TECHNOLOGY
            <small>Office of the Registrar</small>
          </div>
          <div className="portal-doc-type">Academic Record</div>
        </header>

        <h2 className="portal-doc-band">Student Information</h2>
        <div className="portal-kv-grid" style={{ marginBottom: 8 }}>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Name</span>
            <span className="portal-kv-value">{student.fullName}</span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Student No.</span>
            <span className="portal-kv-value">{student.studentNumber}</span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Program &amp; Classification</span>
            <span className="portal-kv-value">
              {student.program} • {student.studentTrackClassification}
            </span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Curriculum Version</span>
            <span className="portal-kv-value">{student.curriculumCode}</span>
          </div>
        </div>

        <h2 className="portal-doc-band">Published Academic History</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Subject Code</th>
                <th>Descriptive Title</th>
                <th className="num">Attempt</th>
                <th className="num">Final Grade</th>
                <th className="num">Credits</th>
                <th>Remark</th>
              </tr>
            </thead>
            <tbody>
              {publishedTerms.map((term) => (
                <React.Fragment key={`${term.academicYear}-${term.semester}`}>
                  <tr className="portal-doc-term-row">
                    <td colSpan="6">{term.academicYear} • {term.semester}</td>
                  </tr>
                  {term.subjects.map((sub, idx) => (
                    <tr key={`${sub.code}-${sub.attempt}-${idx}`}>
                      <td className="ui-cell-nowrap"><strong>{sub.code}</strong></td>
                      <td>{sub.title}</td>
                      <td className="num">#{sub.attempt || 1}</td>
                      <td className="num"><strong>{sub.grade}</strong></td>
                      <td className="num">{Number(sub.units || 0).toFixed(1)}</td>
                      <td>
                        <StatusBadge
                          status={sub.gradeStatus === 'Passed' ? 'cleared' : 'hold'}
                          label={sub.gradeStatus}
                        />
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="portal-doc-summary">
          <span>Published subjects shown: <strong>{flatSubjects.length}</strong> (unpublished drafts excluded)</span>
          <span>Earned units (synthetic): <strong>{earnedUnits.toFixed(1)}</strong></span>
        </div>

        <footer className="portal-doc-foot">
          REFERENCE ONLY — Not an Official Transcript of Records. Request an official copy from the Office of the Registrar.
        </footer>
      </article>

      <div className="portal-doc-restricted-print-msg">
        Academic record view only — request an official transcript from the Office of the Registrar.
      </div>
    </div>
  );
}

/**
 * Curriculum Viewer & Progress Preview (F83 / F84)
 * Visual reference: NAVIS_V3_Screen_Architecture/curriculum-viewer.html
 * - Curriculum-only mode: Applicant (Published Curricula) or Student toggle
 * - Progress mode: Student assigned curriculum using PUBLISHED grades only
 */
export function PortalCurriculumPreview({
  curricula = [],
  assignedCurriculum = null,
  publishedGradesFlat = [],
  allowProgressMode = false,
  scopeLabel = 'Published Program Curriculum',
}) {
  const list = assignedCurriculum ? [assignedCurriculum] : curricula;
  const [selectedCode, setSelectedCode] = useState(list[0]?.code || '');
  const [mode, setMode] = useState(allowProgressMode ? 'progress' : 'curriculum');

  const activeCurriculum = list.find((c) => c.code === selectedCode) || list[0];
  if (!activeCurriculum) {
    return <EmptyState title="No Published Curriculum" description="No published program curricula are available." />;
  }

  // Only published passing grades count toward completion (never draft grades)
  const publishedGradeMap = new Map();
  publishedGradesFlat.forEach((g) => {
    if (g.published !== true) return;
    const key = g.code.toUpperCase();
    const existing = publishedGradeMap.get(key);
    if (!existing || g.gradeStatus === 'Passed') {
      publishedGradeMap.set(key, g);
    }
  });

  const grouped = [];
  const seen = new Map();
  (activeCurriculum.subjects || []).forEach((s) => {
    const key = `${s.year}-${s.term}`;
    if (!seen.has(key)) {
      const grp = { key, year: s.year, term: s.term, items: [] };
      seen.set(key, grp);
      grouped.push(grp);
    }
    seen.get(key).items.push(s);
  });

  const totalCurriculumUnits = (activeCurriculum.subjects || []).reduce(
    (sum, s) => sum + Number(s.lec || 0) + Number(s.lab || 0),
    0
  );
  const completedUnits = (activeCurriculum.subjects || []).reduce((sum, s) => {
    const match = publishedGradeMap.get(s.code.toUpperCase());
    if (match && match.gradeStatus === 'Passed') {
      return sum + Number(s.lec || 0) + Number(s.lab || 0);
    }
    return sum;
  }, 0);

  return (
    <div className="portal-form-stack">
      <div className="portal-inline-actions" style={{ justifyContent: 'space-between' }}>
        {list.length > 1 ? (
          <select
            className="form-select"
            style={{ maxWidth: 320 }}
            value={activeCurriculum.code}
            onChange={(e) => setSelectedCode(e.target.value)}
            aria-label="Select published program curriculum"
          >
            {list.map((c) => (
              <option key={c.code} value={c.code}>
                {c.program} ({c.code})
              </option>
            ))}
          </select>
        ) : (
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#042a4e' }}>
            {activeCurriculum.program} • {activeCurriculum.code}
          </span>
        )}

        {allowProgressMode && (
          <div className="portal-pill-tabs" role="tablist" aria-label="Curriculum display mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'progress'}
              className={`portal-pill-tab ${mode === 'progress' ? 'active' : ''}`}
              onClick={() => setMode('progress')}
            >
              Progress Mode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'curriculum'}
              className={`portal-pill-tab ${mode === 'curriculum' ? 'active' : ''}`}
              onClick={() => setMode('curriculum')}
            >
              Curriculum Only
            </button>
          </div>
        )}
      </div>

      <article className="portal-doc-paper" aria-label="Curriculum Viewer">
        <header className="portal-doc-header">
          <img src={crestEmblem} alt="SCMBT Official Crest" className="portal-doc-crest" />
          <div className="portal-doc-school">
            SOUTHWESTERN COLLEGE OF MARITIME,<br />BUSINESS AND TECHNOLOGY
            <small>Office of the Registrar</small>
          </div>
          <div className="portal-doc-type">
            {mode === 'progress' ? 'Curriculum Progress' : 'Curriculum Record'}
          </div>
        </header>

        <h2 className="portal-doc-band">Program Information</h2>
        <div className="portal-kv-grid" style={{ marginBottom: 8 }}>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Program</span>
            <span className="portal-kv-value">{activeCurriculum.program}</span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Version</span>
            <span className="portal-kv-value">{activeCurriculum.version}</span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Classification</span>
            <span className="portal-kv-value">{activeCurriculum.classification}</span>
          </div>
          <div className="portal-kv-item">
            <span className="portal-kv-label">Scope</span>
            <span className="portal-kv-value">{scopeLabel}</span>
          </div>
        </div>

        <h2 className="portal-doc-band">Curriculum Checklist</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Descriptive Title</th>
                <th className="num">LEC</th>
                <th className="num">LAB</th>
                <th className="num">Units</th>
                <th>Requisite</th>
                {mode === 'progress' && (
                  <>
                    <th className="num">Grade</th>
                    <th>Status</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {grouped.map((g) => {
                const termUnits = g.items.reduce((a, s) => a + s.lec + s.lab, 0);
                return (
                  <React.Fragment key={g.key}>
                    <tr className="portal-doc-term-row">
                      <td colSpan={mode === 'progress' ? 8 : 6}>
                        Year {g.year} • Semester {g.term}
                      </td>
                    </tr>
                    {g.items.map((s) => {
                      const pub = publishedGradeMap.get(s.code.toUpperCase());
                      const completed = pub && pub.gradeStatus === 'Passed';
                      return (
                        <tr key={s.code}>
                          <td className="ui-cell-nowrap"><strong>{s.code}</strong></td>
                          <td>{s.title}</td>
                          <td className="num">{s.lec}</td>
                          <td className="num">{s.lab}</td>
                          <td className="num">{s.lec + s.lab}</td>
                          <td className="ui-cell-nowrap">{s.req}</td>
                          {mode === 'progress' && (
                            <>
                              <td className="num">{pub ? pub.grade : '—'}</td>
                              <td>
                                <StatusBadge
                                  status={completed ? 'cleared' : 'pending'}
                                  label={completed ? 'Completed' : 'Not Credited'}
                                />
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                    <tr>
                      <td colSpan="4"><strong>Term Units</strong></td>
                      <td className="num"><strong>{termUnits}</strong></td>
                      <td colSpan={mode === 'progress' ? 3 : 1} />
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="portal-doc-summary">
          <span>Curriculum excerpt units: <strong>{totalCurriculumUnits}</strong></span>
          {mode === 'progress' && (
            <span>Published completed units: <strong>{completedUnits}</strong> (draft grades excluded)</span>
          )}
        </div>

        <footer className="portal-doc-foot">
          REFERENCE ONLY — Official certified curriculum copies are issued by the Office of the Registrar.
        </footer>
      </article>
    </div>
  );
}

export function PortalReadOnlyNotice({ text }) {
  return (
    <div className="portal-sim-banner" style={{ borderLeftColor: '#f98809' }}>
      <ShieldAlert size={15} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2, color: '#b45309' }} />
      <span>{text}</span>
    </div>
  );
}
