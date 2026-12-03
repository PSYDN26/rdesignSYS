import React from 'react';
import {
  Building2,
  Users,
  Wallet,
  Inbox,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getManagedCampuses,
  getApplicantReviews,
  getAllPromissoryNotes,
  getCurriculumGovernance,
  getFinancialCorrections,
  getGradebookEntries,
  getOfficialTranscriptQueue,
} from '../services/clientWorkflowStore';
import { getFacilityRooms, getNormalizedSections, STUDENTS_DIRECTORY } from '../services/cr001DomainService';
import './CR001CR002Workspaces.css';

/**
 * F76: Executive & Institutional Operations Dashboard (Replaces legacy placeholder)
 */
export default function MainContent({ onNavigateToTab }) {
  const campuses = getManagedCampuses();
  const rooms = getFacilityRooms({ activeOnly: true });
  const sections = getNormalizedSections();
  const applicants = getApplicantReviews();
  const pns = getAllPromissoryNotes();
  const curricula = getCurriculumGovernance().curriculaQueue;
  const corrections = getFinancialCorrections();
  const grades = getGradebookEntries('ALL');
  const torQueue = getOfficialTranscriptQueue();

  const publishedGradesCount = grades.filter((g) => g.publicationStatus === 'published').length;
  const pendingApprovals =
    curricula.filter((c) => c.approvalStatus !== 'Published').length +
    pns.filter((p) => p.status !== 'Approved' && p.status !== 'Rejected').length +
    corrections.filter((f) => f.status === 'Pending Independent Approval').length;

  return (
    <div className="navis-workspace-shell" data-testid="executive-dashboard">
      <PageHeader
        title="SCMBT Multi-Campus Executive & Operations Dashboard"
        subtitle="AY 2024–2025 • 2nd Semester — Live institutional enrollment funnel, finance, grading readiness & pending governance approvals (F76)."
        actions={
          <StatusBadge status="info" label={`${campuses.length} Active Campuses`} />
        }
      />

      {/* Executive KPI Strip */}
      <div className="navis-kpi-strip">
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Active Enrolled Roster</span>
          <span className="navis-kpi-value">{STUDENTS_DIRECTORY.length} Students</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Active Sections &amp; Rooms</span>
          <span className="navis-kpi-value">{sections.length} Sec / {rooms.length} Rooms</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Published Grades Progress</span>
          <span className="navis-kpi-value">{publishedGradesCount}/{grades.length} Published</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Pending Governance Approvals</span>
          <span className="navis-kpi-value" style={{ color: pendingApprovals > 0 ? '#b45309' : '#047857' }}>
            {pendingApprovals} Pending
          </span>
        </div>
      </div>

      {/* Campus Operational Summary & Pending Workflows */}
      <div className="navis-grid-2">
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <Building2 size={15} />
              <span>Multi-Campus Enrollment &amp; Facility Readiness</span>
            </h2>
          </div>
          <div className="navis-table-wrap">
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Campus</th>
                  <th className="navis-num">Students</th>
                  <th className="navis-num">Active Rooms</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {campuses.map((c) => {
                  const stCount = STUDENTS_DIRECTORY.filter((s) => s.campusId === c.id).length;
                  const rmCount = rooms.filter((r) => r.campusId === c.id).length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.code}</strong>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{c.name}</div>
                      </td>
                      <td className="navis-num"><strong>{stCount}</strong></td>
                      <td className="navis-num">{rmCount}</td>
                      <td><StatusBadge status="cleared" label="Operational" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <Inbox size={15} />
              <span>Active Operational Queues</span>
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { icon: Users, label: 'Admissions Applicant Review', meta: `${applicants.length} applicant(s)`, tab: 'registrar-admissions-review' },
              { icon: Wallet, label: 'Promissory Notes & Exam Permits', meta: `${pns.length} PN request(s)`, tab: 'accounting-finance-ops' },
              { icon: GraduationCap, label: 'Grade Submission Control (CR-003)', meta: `${publishedGradesCount}/${grades.length} published`, tab: 'registrar-grade-submission-control' },
              { icon: ClipboardCheck, label: 'Official Transcript Requests (F81–F82)', meta: `${torQueue.length} request(s)`, tab: 'registrar-academic-records' },
              { icon: ShieldCheck, label: 'Policy Confirmation Hub & Approvals (F72–F75)', meta: `${pendingApprovals} pending`, tab: 'admin-hub' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.tab}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={16} color="#042a4e" />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#042a4e' }}>{item.label}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{item.meta}</div>
                    </div>
                  </div>
                  {onNavigateToTab && (
                    <button
                      type="button"
                      className="ui-btn ui-btn--outline ui-btn--sm"
                      onClick={() => onNavigateToTab(item.tab)}
                    >
                      Open
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="navis-banner-info">
        <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
        <span>
          <strong>Client Workflow Confirmation Mode:</strong> All 7 Master Workflows (47 steps) and 87 V3 logical features are accessible across the 9 baseline roles with synthetic cross-screen data. Unapproved institutional policies (`D-02`–`D-06`) remain inactive pending client sign-off.
        </span>
      </div>
    </div>
  );
}
