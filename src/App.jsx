import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, Clock, ShieldAlert } from 'lucide-react';
import NavigationProvider from './navigation/NavigationProvider';
import { useNavigation } from './navigation/useNavigation';
import { getPageByTabId } from './navigation/NavigationRegistry';
import { isDemoRoleSwitchAllowed } from './services/portalDomainService';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import CircleBottomNav from './components/CircleBottomNav';
import CommandSearchModal from './components/CommandSearchModal';
import StudentPortalViews from './components/portal/StudentPortalViews';
import ApplicantPortalViews from './components/portal/ApplicantPortalViews';
import GuidanceExamBank from './components/GuidanceExamBank';
import ApplicantExamRunner from './components/ApplicantExamRunner';
import ApplicantReferralSlip from './components/ApplicantReferralSlip';
import GuidanceAptitudeResults from './components/GuidanceAptitudeResults';
import GuidanceLegacyMigration from './components/GuidanceLegacyMigration';
import FacultyClassRoster from './components/FacultyClassRoster';
import FacultyGradingWorkspace from './components/FacultyGradingWorkspace';
import RegistrarGradeSubmissionControl from './components/RegistrarGradeSubmissionControl';
import RegistrarSubjectSetup from './components/RegistrarSubjectSetup';
import RegistrarCurriculumSetup from './components/RegistrarCurriculumSetup';
import CurriculumGovernanceWorkspace from './components/CurriculumGovernanceWorkspace';
import RegistrarAcademicRecordsWorkspace from './components/RegistrarAcademicRecordsWorkspace';
import RegistrarAdmissionsReview from './components/RegistrarAdmissionsReview';
import PostEnrollmentProvisioning from './components/PostEnrollmentProvisioning';
import RegistrarEnrollmentRun from './components/RegistrarEnrollmentRun';
import RegistrarSectionSetup from './components/RegistrarSectionSetup';
import InstitutionFacilitiesSetup from './components/InstitutionFacilitiesSetup';
import AccountingTuitionSetup from './components/AccountingTuitionSetup';
import AccountingAssessmentWorkspace from './components/AccountingAssessmentWorkspace';
import AccountingTargetedCharges from './components/AccountingTargetedCharges';
import AccountingFinanceOpsWorkspace from './components/AccountingFinanceOpsWorkspace';
import InstitutionalAdminWorkspace from './components/InstitutionalAdminWorkspace';
import StudentClearanceGate from './components/StudentClearanceGate';
import InterimEvaluationHub from './components/InterimEvaluationHub';
import CashierSeriesManager from './components/CashierSeriesManager';
import CashierRegisterPOS from './components/CashierRegisterPOS';
import RegistrarEnrollmentConfirm from './components/RegistrarEnrollmentConfirm';
import SystemSettings from './components/SystemSettings';
import PortalAuthPreview from './components/PortalAuthPreview';
import { SYSTEM_ROLES } from './data/examMockData';

// Strictly disabled in production builds (Prompt 02 / Conflict C-03)
const ALLOW_ROLE_SWITCH = isDemoRoleSwitchAllowed({
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
  VITE_ALLOW_DEMO_ROLE_SWITCH: import.meta.env.VITE_ALLOW_DEMO_ROLE_SWITCH,
});

function AppShell() {
  const {
    activeRole: currentRole,
    activePage: activeTab,
    navigateToPage,
    switchRole,
    canAccessTab,
    accessDeniedNotice,
  } = useNavigation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isSignedOutPreview, setIsSignedOutPreview] = useState(false);

  // Global Cmd+K / Ctrl+K quick search shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Direct URL access (?page=...) guarded by authorization & path reconstruction
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const directPage = params.get('page');
    if (directPage) {
      navigateToPage(directPage, { reconstructPath: true });
    }
  }, [navigateToPage]);

  const handleRoleChange = (newRoleId, targetTab = null) => {
    if (!ALLOW_ROLE_SWITCH) return;
    switchRole(newRoleId, targetTab);
  };

  const handleDirectNavigate = (tabId) => {
    navigateToPage(tabId, { reconstructPath: true });
  };

  const handleUtilityAction = (utilityItem) => {
    if (utilityItem?.action_key === 'auth.signout') {
      setIsSignedOutPreview(true);
    }
  };

  const getPageTitle = () => {
    const pageMeta = getPageByTabId(activeTab);
    return pageMeta?.title || 'SCMBT Portal';
  };

  const getUserBadge = () => {
    const activeRoleObj = SYSTEM_ROLES.find((r) => r.id === currentRole);
    if (activeRoleObj) {
      return activeRoleObj.user;
    }
    return { name: 'Juan Dela Cruz', tier: 'Student', classification: 'Maritime Cadet', avatar: '01' };
  };

  const activePageMeta = getPageByTabId(activeTab);
  const isAuthorizedForActiveTab = canAccessTab(activeTab);
  const canOpenSettings = canAccessTab('settings');
  const isStudentPortalRoute = activePageMeta?.audience === 'student';
  const isApplicantPortalRoute = activePageMeta?.audience === 'applicant';

  if (isSignedOutPreview) {
    return (
      <PortalAuthPreview
        allowDemoRoleSwitch={ALLOW_ROLE_SWITCH}
        currentRole={currentRole}
        onSignIn={(roleId) => {
          if (ALLOW_ROLE_SWITCH && roleId && roleId !== currentRole) {
            switchRole(roleId);
          }
          setIsSignedOutPreview(false);
        }}
      />
    );
  }

  return (
    <div className="app-grey-page-wrapper">
      <div className="prod-app-shell">
        <Sidebar onUtilityAction={handleUtilityAction} />

        <div className="prod-stage-wrapper">
          <TopBar
            title={getPageTitle()}
            lessonCount={1}
            user={getUserBadge()}
            currentRole={currentRole}
            rolesList={ALLOW_ROLE_SWITCH ? SYSTEM_ROLES : null}
            onRoleChange={ALLOW_ROLE_SWITCH ? handleRoleChange : null}
            onSearchClick={() => setIsSearchOpen(true)}
            showSettingsButton={canOpenSettings}
            onSettingsClick={canOpenSettings ? () => handleDirectNavigate('settings') : null}
            isSettingsActive={activeTab === 'settings'}
            onSupportClick={() => setIsSupportOpen(true)}
            isSupportActive={isSupportOpen}
            unreadCount={1}
          />

          {accessDeniedNotice && (
            <div className="nav-access-denied-toast" role="alert">
              <ShieldAlert size={15} strokeWidth={2.2} />
              <span>{accessDeniedNotice}</span>
            </div>
          )}

          {/* AUTHORIZED VIEW SWITCHER */}
          {!isAuthorizedForActiveTab ? (
            <div className="prod-fullwidth-workspace">
              <div className="nav-unauthorized-card">
                <ShieldAlert size={28} strokeWidth={2} />
                <h2>Access Restricted</h2>
                <p>Your active role does not have permission to open this screen.</p>
              </div>
            </div>
          ) : isStudentPortalRoute ? (
            <div className="prod-fullwidth-workspace">
              <StudentPortalViews
                activeTab={activeTab === 'profile' ? 'student-profile' : activeTab}
                onNavigate={handleDirectNavigate}
              />
            </div>
          ) : isApplicantPortalRoute ? (
            <div className="prod-fullwidth-workspace">
              <ApplicantPortalViews
                activeTab={activeTab}
                onNavigate={handleDirectNavigate}
              />
            </div>
          ) : activeTab === 'registrar-admissions-review' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarAdmissionsReview />
            </div>
          ) : activeTab === 'registrar-post-enrollment' ? (
            <div className="prod-fullwidth-workspace">
              <PostEnrollmentProvisioning />
            </div>
          ) : activeTab === 'gate-7' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarSubjectSetup onNavigateToCurriculum={() => handleDirectNavigate('gate-8')} />
            </div>
          ) : activeTab === 'gate-8' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarCurriculumSetup onNavigateToSubjects={() => handleDirectNavigate('gate-7')} />
            </div>
          ) : activeTab === 'curriculum-governance' ? (
            <div className="prod-fullwidth-workspace">
              <CurriculumGovernanceWorkspace currentRole={currentRole} />
            </div>
          ) : activeTab === 'registrar-academic-records' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarAcademicRecordsWorkspace currentRole={currentRole} />
            </div>
          ) : activeTab === 'gate-9' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarEnrollmentRun onNavigateToSections={() => handleDirectNavigate('gate-10')} />
            </div>
          ) : activeTab === 'gate-10' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarSectionSetup
                onNavigateToRuns={() => handleDirectNavigate('gate-9')}
                onNavigateToFacilities={canAccessTab('institution-facilities') ? () => handleDirectNavigate('institution-facilities') : null}
              />
            </div>
          ) : activeTab === 'institution-facilities' ? (
            <div className="prod-fullwidth-workspace">
              <InstitutionFacilitiesSetup onNavigateToSections={() => handleDirectNavigate('gate-10')} />
            </div>
          ) : activeTab === 'gate-11' ? (
            <div className="prod-fullwidth-workspace">
              <AccountingTuitionSetup
                currentRole={currentRole}
                onNavigateToTargetedCharges={canAccessTab('accounting-targeted-charges') ? () => handleDirectNavigate('accounting-targeted-charges') : null}
              />
            </div>
          ) : activeTab === 'accounting-assessment' ? (
            <div className="prod-fullwidth-workspace">
              <AccountingAssessmentWorkspace
                currentRole={currentRole}
                onNavigateToCashier={() => handleDirectNavigate('gate-14b')}
                onNavigateToTargetedCharges={canAccessTab('accounting-targeted-charges') ? () => handleDirectNavigate('accounting-targeted-charges') : null}
              />
            </div>
          ) : activeTab === 'accounting-targeted-charges' ? (
            <div className="prod-fullwidth-workspace">
              <AccountingTargetedCharges currentRole={currentRole} />
            </div>
          ) : activeTab === 'accounting-finance-ops' ? (
            <div className="prod-fullwidth-workspace">
              <AccountingFinanceOpsWorkspace
                currentRole={currentRole}
                onNavigateToTargetedCharges={canAccessTab('accounting-targeted-charges') ? () => handleDirectNavigate('accounting-targeted-charges') : null}
                onNavigateToTuition={canAccessTab('gate-11') ? () => handleDirectNavigate('gate-11') : null}
              />
            </div>
          ) : activeTab === 'gate-12' ? (
            <div className="prod-fullwidth-workspace">
              <StudentClearanceGate onNavigateToEvaluation={() => handleDirectNavigate('gate-13')} />
            </div>
          ) : activeTab === 'gate-13' ? (
            <div className="prod-fullwidth-workspace">
              <InterimEvaluationHub
                currentRole={currentRole}
                onNavigateToCashier={() => handleDirectNavigate('gate-14b')}
                onNavigateToConfirm={() => handleDirectNavigate('gate-15')}
              />
            </div>
          ) : activeTab === 'gate-14a' ? (
            <div className="prod-fullwidth-workspace">
              <CashierSeriesManager onNavigateToPOS={() => handleDirectNavigate('gate-14b')} />
            </div>
          ) : activeTab === 'gate-14b' || activeTab === 'gate-14' ? (
            <div className="prod-fullwidth-workspace">
              <CashierRegisterPOS onNavigateToCOE={() => handleDirectNavigate('gate-15')} />
            </div>
          ) : activeTab === 'gate-15' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarEnrollmentConfirm currentRole={currentRole} />
            </div>
          ) : activeTab === 'exam-bank' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceExamBank />
            </div>
          ) : activeTab === 'applicant-exam' ? (
            <div className="prod-fullwidth-workspace">
              <ApplicantExamRunner
                onNavigateToReferral={() => handleDirectNavigate('referral-slip')}
                onNavigateToCourseSelection={() => handleDirectNavigate('aptitude-results')}
                onBackToExamBank={() => handleDirectNavigate('exam-bank')}
              />
            </div>
          ) : activeTab === 'referral-slip' ? (
            <div className="prod-fullwidth-workspace">
              <ApplicantReferralSlip onBackToExam={() => handleDirectNavigate('applicant-exam')} />
            </div>
          ) : activeTab === 'aptitude-results' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceAptitudeResults />
            </div>
          ) : activeTab === 'legacy-migration' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceLegacyMigration currentRole={currentRole} />
            </div>
          ) : activeTab === 'faculty-roster' ? (
            <div className="prod-fullwidth-workspace">
              <FacultyClassRoster />
            </div>
          ) : activeTab === 'faculty-grading' ? (
            <div className="prod-fullwidth-workspace">
              <FacultyGradingWorkspace currentRole={currentRole} />
            </div>
          ) : activeTab === 'registrar-grade-submission-control' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarGradeSubmissionControl currentRole={currentRole} />
            </div>
          ) : activeTab === 'admin-hub' ? (
            <div className="prod-fullwidth-workspace">
              <InstitutionalAdminWorkspace
                currentRole={currentRole}
                onNavigateToFacilities={canAccessTab('institution-facilities') ? () => handleDirectNavigate('institution-facilities') : null}
              />
            </div>
          ) : activeTab === 'settings' ? (
            <div className="prod-fullwidth-workspace">
              <SystemSettings
                currentRole={currentRole}
                allowRoleSwitch={ALLOW_ROLE_SWITCH}
                onRoleChange={handleRoleChange}
                onNavigateToTab={handleDirectNavigate}
              />
            </div>
          ) : (
            <div className="prod-fullwidth-workspace">
              <MainContent onNavigateToTab={handleDirectNavigate} />
            </div>
          )}
        </div>

        <CircleBottomNav />

        <CommandSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onOpenSupport={() => setIsSupportOpen(true)}
        />

        {isSupportOpen && (
          <div
            className="modal-backdrop"
            onClick={() => setIsSupportOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Support and Help Desk"
          >
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Support &amp; Help Desk</h2>
                <button
                  type="button"
                  className="icon-action-btn"
                  onClick={() => setIsSupportOpen(false)}
                  aria-label="Close support dialog"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body">
                <p className="support-modal-desc">
                  Contact the SCMBT Institutional Portal support team for account access, enrollment assistance, or technical issues.
                </p>
                <div className="support-contact-list">
                  <div className="support-contact-item">
                    <Mail size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">IT &amp; Portal Help Desk</div>
                      <div className="support-contact-value">support@scmbt.edu.ph</div>
                    </div>
                  </div>
                  <div className="support-contact-item">
                    <Phone size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">Registrar &amp; Admissions Hotline</div>
                      <div className="support-contact-value">(02) 8524-7100 loc. 204</div>
                    </div>
                  </div>
                  <div className="support-contact-item">
                    <Clock size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">Office Hours</div>
                      <div className="support-contact-value">Mon–Fri, 08:00 AM – 05:00 PM PHT</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsSupportOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <NavigationProvider initialRole="registrar" initialPage="home">
      <AppShell />
    </NavigationProvider>
  );
}
